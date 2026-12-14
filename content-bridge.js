(() => {
  // src/utils/blacklist.js
  function isBlacklisted(blacklist, href) {
    if (!blacklist) {
      return false;
    }
    const regStrip2 = /^[\r\t\f\v ]+|[\r\t\f\v ]+$/gm;
    const regEndsWithFlags2 = /\/(?!.*(.).*\1)[gimsuy]*$/;
    const escapeRegExp2 = (str) => str.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&");
    for (const rawMatch of blacklist.split("\n")) {
      const match = rawMatch.replace(regStrip2, "");
      if (match.length === 0) {
        continue;
      }
      let regexp;
      if (match.startsWith("/")) {
        try {
          const parts = match.split("/");
          if (parts.length < 3) {
            continue;
          }
          const hasFlags = regEndsWithFlags2.test(match);
          const flags = hasFlags ? parts.pop() : "";
          const regex = parts.slice(1, hasFlags ? void 0 : -1).join("/");
          if (!regex) {
            continue;
          }
          regexp = new RegExp(regex, flags);
        } catch {
          continue;
        }
      } else {
        const escapedMatch = escapeRegExp2(match);
        const looksLikeDomain = match.includes(".") && !match.includes("/");
        if (looksLikeDomain) {
          regexp = new RegExp(`(^|\\.|//)${escapedMatch}(\\/|:|$)`);
        } else {
          regexp = new RegExp(escapedMatch);
        }
      }
      if (regexp.test(href)) {
        return true;
      }
    }
    return false;
  }

  // src/utils/site-pattern.js
  var regStrip = /^[\r\t\f\v ]+|[\r\t\f\v ]+$/gm;
  var regEndsWithFlags = /\/(?!.*(.).*\1)[gimsuy]*$/;
  var escapeRegExp = (str) => str.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&");
  function compilePattern(raw) {
    const pattern = raw.replace(regStrip, "");
    if (pattern.length === 0) {
      return null;
    }
    if (pattern.startsWith("/")) {
      try {
        const parts = pattern.split("/");
        if (parts.length < 3) {
          return null;
        }
        const hasFlags = regEndsWithFlags.test(pattern);
        const flags = hasFlags ? parts.pop() : "";
        const regex = parts.slice(1, hasFlags ? void 0 : -1).join("/");
        if (!regex) {
          return null;
        }
        return new RegExp(regex, flags);
      } catch {
        return null;
      }
    }
    const escaped = escapeRegExp(pattern);
    const looksLikeDomain = pattern.includes(".") && !pattern.includes("/");
    if (looksLikeDomain) {
      return new RegExp(`(^|\\.|//)${escaped}(\\/|:|$)`);
    }
    return new RegExp(escaped);
  }
  function matchSiteRule(rules, href) {
    if (!rules || !rules.length) {
      return null;
    }
    for (const rule of rules) {
      const regexp = compilePattern(rule.pattern || "");
      if (regexp && regexp.test(href)) {
        return rule;
      }
    }
    return null;
  }
  window.VSC = window.VSC || {};
  window.VSC.matchSiteRule = matchSiteRule;

  // src/entries/content-bridge.js
  var SPEED_MIN = 0.07;
  var SPEED_MAX = 16;
  var docEl = document.documentElement;
  var bridgeInitialized = false;
  function dispatchAbort() {
    docEl.dispatchEvent(new CustomEvent("VSC_SETTINGS_READY", { detail: { abort: true } }));
  }
  function init() {
    try {
      if (bridgeInitialized) {
        return;
      }
      bridgeInitialized = true;
      if (location.protocol === "about:") {
        docEl.addEventListener("VSC_REQUEST_SETTINGS", dispatchAbort, { once: true });
        return;
      }
      let disabledForDocument = false;
      let bridgeActive = false;
      const settingsReady = chrome.storage.sync.get(null).catch((error) => {
        console.error("[VSC] Initial settings load failed:", error);
        return null;
      });
      docEl.addEventListener(
        "VSC_REQUEST_SETTINGS",
        async () => {
          const settings = await settingsReady;
          if (!settings) {
            dispatchAbort();
            return;
          }
          const blacklisted = !settings.siteRules && isBlacklisted(settings.blacklist, location.href);
          const siteRuleMatch = matchSiteRule(settings.siteRules, location.href);
          const siteDisabled = siteRuleMatch && siteRuleMatch.enabled === false;
          if (disabledForDocument || settings.enabled === false || blacklisted || siteDisabled) {
            dispatchAbort();
            return;
          }
          const publicSettings = { ...settings };
          delete publicSettings.blacklist;
          delete publicSettings.enabled;
          bridgeActive = true;
          startUsageStats(() => bridgeActive);
          docEl.dispatchEvent(
            new CustomEvent("VSC_SETTINGS_READY", {
              detail: {
                settings: publicSettings,
                hostname: location.hostname.replace(/^www\./, "")
              }
            })
          );
        },
        { once: true }
      );
      chrome.storage.onChanged.addListener((changes, namespace) => {
        if (namespace !== "sync") {
          return;
        }
        const enabledChange = changes.enabled;
        if (enabledChange?.oldValue === false || enabledChange?.newValue === false) {
          disabledForDocument = true;
        }
        if (enabledChange?.newValue === false) {
          bridgeActive = false;
          docEl.dispatchEvent(new CustomEvent("VSC_MESSAGE", { detail: { type: "VSC_TEARDOWN" } }));
          return;
        }
        if (!bridgeActive) {
          return;
        }
        const relayChanges = { ...changes };
        delete relayChanges.enabled;
        delete relayChanges.blacklist;
        if (Object.keys(relayChanges).length > 0) {
          docEl.dispatchEvent(new CustomEvent("VSC_STORAGE_CHANGED", { detail: relayChanges }));
        }
      });
      chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
        if (request?.type === "VSC_GET_HOST") {
          sendResponse({ host: location.hostname || "" });
          return false;
        }
        if (bridgeActive) {
          docEl.dispatchEvent(new CustomEvent("VSC_MESSAGE", { detail: request }));
        }
      });
      const handleWriteStorage = (e) => {
        try {
          if (!bridgeActive) {
            return;
          }
          const data = e.detail;
          if (!data || typeof data !== "object") {
            return;
          }
          if ("lastSpeed" in data) {
            const speed = data.lastSpeed;
            if (typeof speed === "number" && Number.isFinite(speed)) {
              const validatedSpeed = Math.min(Math.max(speed, SPEED_MIN), SPEED_MAX);
              chrome.storage.sync.set({
                lastSpeed: validatedSpeed
              });
              try {
                chrome.runtime.sendMessage({
                  type: "VSC_UPDATE_BADGE",
                  speed: validatedSpeed
                });
              } catch {
              }
            }
          }
        } catch (err) {
          if (err.message?.includes("Extension context invalidated")) {
            docEl.removeEventListener("VSC_WRITE_STORAGE", handleWriteStorage);
          }
        }
      };
      docEl.addEventListener("VSC_WRITE_STORAGE", handleWriteStorage);
    } catch (error) {
      console.error("[VSC] Bridge init failed:", error);
    }
  }
  // === 波波倍速 本地使用统计 + 视频角落好评提示（仅存 chrome.storage.local，不上报）===
  // 没有定时器：只在视频倍速变化、页面隐藏/关闭时顺手结算。
  // 节省时间 ≈ 这段倍速播放推进的内容时长 × (1 − 1/r)，只是个大概数。
  var STATS_KEY = "boboSpeedStats";
  var REVIEW_KEY = "bobo_speed_review_v2";
  var REVIEW_MIN_DAYS = 3;
  var REVIEW_MAX_ROUNDS = 4;
  var TOAST_MAX = 3;
  var TOAST_GAP_MS = 3 * 24 * 60 * 60 * 1e3;
  var TOAST_SHOW_MS = 12e3;
  var REVIEW_CHROME_URL = "https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa/reviews";
  var REVIEW_EDGE_URL = "https://microsoftedge.microsoft.com/addons/detail/kaephlignbhbmcpgnpnbodnbphehamlh";
  var statsStarted = false;
  function formatSavedDesc(savedSec) {
    const msg = (k, s) => chrome.i18n.getMessage(k, s) || "";
    const minutes = Math.floor((savedSec || 0) / 60);
    if (minutes >= 48 * 60) return msg("reviewDescSavedDays", [String(Math.floor(minutes / 1440))]);
    if (minutes >= 120) return msg("reviewDescSavedHours", [String(Math.floor(minutes / 60))]);
    if (minutes >= 10) return msg("reviewDescSaved", [String(minutes)]);
    return msg("reviewDesc");
  }
  function startUsageStats(isActive) {
    if (statsStarted) {
      return;
    }
    statsStarted = true;
    const localDay = () => {
      const d = new Date();
      return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    };
    let seg = null;
    let pendingSec = 0;
    let pendingDay = false;
    let commitTimer = null;
    let toastTried = false;
    const closeSeg = () => {
      if (!seg) return;
      const delta = seg.video.currentTime - seg.pos;
      if (seg.rate > 1 && delta > 0 && delta < 6 * 3600) {
        pendingSec += delta * (1 - 1 / seg.rate);
      }
      seg = null;
    };
    const openSeg = (v) => {
      seg = v.playbackRate > 1 && !v.paused ? { video: v, pos: v.currentTime, rate: Math.min(v.playbackRate, SPEED_MAX) } : null;
    };
    const commit = (video) => {
      commitTimer = null;
      if (pendingSec <= 0 && !pendingDay) return;
      const add = pendingSec;
      const markDay = pendingDay;
      pendingSec = 0;
      pendingDay = false;
      try {
        chrome.storage.local.get({ [STATS_KEY]: {} }, (res) => {
          if (chrome.runtime.lastError) return;
          const s = res[STATS_KEY] || {};
          const today = localDay();
          const next = {
            savedSec: Math.round((s.savedSec || 0) + add),
            days: (s.days || 0) + (markDay && s.lastDay !== today ? 1 : 0),
            lastDay: markDay ? today : s.lastDay || ""
          };
          chrome.storage.local.set({ [STATS_KEY]: next });
          if (video) maybeShowToast(video, next);
        });
      } catch {
      }
    };
    const scheduleCommit = (video) => {
      clearTimeout(commitTimer);
      commitTimer = setTimeout(() => commit(video), 2e3);
    };
    const settle = () => {
      if (!seg) return;
      const v = seg.video;
      closeSeg();
      openSeg(v);
      clearTimeout(commitTimer);
      commit(null);
    };
    const onMedia = (e) => {
      const v = e.target;
      if (!v || v.tagName !== "VIDEO" || !isActive()) return;
      if (e.type === "ratechange") {
        closeSeg();
        openSeg(v);
        if (v.playbackRate !== 1) pendingDay = true;
        scheduleCommit(v.playbackRate > 1 ? v : null);
      } else if (e.type === "playing") {
        if (!seg || seg.video !== v) {
          closeSeg();
          openSeg(v);
        }
      } else if (seg && seg.video === v) {
        closeSeg();
        scheduleCommit(null);
      }
    };
    for (const type of ["ratechange", "playing", "pause", "ended"]) {
      document.addEventListener(type, onMedia, true);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") settle();
    });
    window.addEventListener("pagehide", settle);

    function maybeShowToast(video, stats) {
      if (toastTried || video.paused || document.fullscreenElement) return;
      const rect = video.getBoundingClientRect();
      if (rect.width < 320 || rect.height < 180) return;
      chrome.storage.local.get({ [REVIEW_KEY]: {}, boboSpeedUseCount: 0 }, (res) => {
        if (chrome.runtime.lastError) return;
        const st = res[REVIEW_KEY] || {};
        const now = Date.now();
        if (st.dismissed || (st.rounds || 0) >= REVIEW_MAX_ROUNDS) return;
        if ((st.toastCount || 0) >= TOAST_MAX) return;
        if (st.toastAt && now - st.toastAt < TOAST_GAP_MS) return;
        if ((stats.days || 0) < REVIEW_MIN_DAYS && (res.boboSpeedUseCount || 0) < 6) return;
        toastTried = true;
        chrome.storage.local.set({ [REVIEW_KEY]: { ...st, toastCount: (st.toastCount || 0) + 1, toastAt: now } });
        renderToast(video, stats);
      });
    }

    function renderToast(video, stats) {
      const msg = (k) => chrome.i18n.getMessage(k) || "";
      const rect = video.getBoundingClientRect();
      const host = document.createElement("div");
      host.style.cssText = `position:fixed;z-index:2147483647;right:${Math.max(window.innerWidth - rect.right + 12, 12)}px;bottom:${Math.max(window.innerHeight - rect.bottom + 52, 12)}px;`;
      const root = host.attachShadow({ mode: "closed" });
      const box = document.createElement("div");
      box.style.cssText = "width:260px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.97);border:1px solid #fed7aa;box-shadow:0 6px 20px rgba(0,0,0,.18);font:12px/1.45 -apple-system,system-ui,sans-serif;color:#1f2937;";
      const title = document.createElement("div");
      title.style.cssText = "display:flex;justify-content:space-between;align-items:center;font-weight:600;font-size:12.5px;";
      title.textContent = msg("reviewTitle");
      const close = document.createElement("button");
      close.textContent = "\u00D7";
      close.title = msg("reviewCloseBtn");
      close.style.cssText = "border:none;background:none;color:#9ca3af;cursor:pointer;font-size:16px;line-height:1;padding:0 0 0 6px;";
      title.appendChild(close);
      const desc = document.createElement("div");
      desc.style.cssText = "color:#6b7280;margin-top:3px;";
      desc.textContent = formatSavedDesc(stats.savedSec);
      const row = document.createElement("div");
      row.style.cssText = "display:flex;gap:6px;margin-top:8px;";
      const btn = (text, primary) => {
        const b = document.createElement("button");
        b.textContent = text;
        b.style.cssText = primary ? "border:none;border-radius:6px;padding:5px 9px;font-size:11.5px;font-weight:600;background:#0ea5e9;color:#fff;cursor:pointer;" : "border:1px solid #e5e7eb;border-radius:6px;padding:5px 9px;font-size:11.5px;background:#fff;color:#4b5563;cursor:pointer;";
        row.appendChild(b);
        return b;
      };
      const rate = btn(msg("reviewRateBtnTwoStep"), true);
      const issue = btn(msg("reviewIssueBtn"), false);
      box.append(title, desc, row);
      root.appendChild(box);
      (document.body || document.documentElement).appendChild(host);
      const hideTimer = setTimeout(() => host.remove(), TOAST_SHOW_MS);
      const dismissForever = () => {
        chrome.storage.local.get({ [REVIEW_KEY]: {} }, (res) => {
          chrome.storage.local.set({ [REVIEW_KEY]: { ...(res[REVIEW_KEY] || {}), dismissed: true } });
        });
      };
      const stop = (e) => e.stopPropagation();
      box.addEventListener("keydown", stop, true);
      box.addEventListener("click", stop);
      rate.addEventListener("click", () => {
        dismissForever();
        window.open(/\bEdg\//.test(navigator.userAgent) ? REVIEW_EDGE_URL : REVIEW_CHROME_URL, "_blank", "noopener");
        clearTimeout(hideTimer);
        host.remove();
      });
      issue.addEventListener("click", () => {
        dismissForever();
        try {
          chrome.runtime.sendMessage({ type: "BOBO_OPEN_OPTIONS" });
        } catch {
        }
        clearTimeout(hideTimer);
        host.remove();
      });
      close.addEventListener("click", () => {
        clearTimeout(hideTimer);
        host.remove();
      });
    }
  }

  init();
})();
