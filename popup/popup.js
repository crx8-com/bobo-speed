(() => {
  // src/ui/popup/popup.js
  var MessageTypes = {
    SET_SPEED: "VSC_SET_SPEED",
    ADJUST_SPEED: "VSC_ADJUST_SPEED",
    RESET_SPEED: "VSC_RESET_SPEED",
    TOGGLE_DISPLAY: "VSC_TOGGLE_DISPLAY",
    SET_AUDIO_FX: "VSC_SET_AUDIO_FX",
    TOGGLE_PIP: "VSC_TOGGLE_PIP",
    TOGGLE_CINEMA: "VSC_TOGGLE_CINEMA",
    LOOP_ACTION: "VSC_LOOP_ACTION"
  };
  // 临时强制英文开关（截图完成后改为 false 即可恢复随浏览器语言自动切换）
  const FORCE_EN = false;
  let forcedMessages = null;
  async function loadForcedLocale() {
    if (!FORCE_EN) return;
    try {
      const res = await fetch(chrome.runtime.getURL("_locales/en/messages.json"));
      forcedMessages = await res.json();
    } catch {
    }
  }
  // 国际化文本读取与替换
  function t(key, ...args) {
    let msg = forcedMessages?.[key]?.message || chrome.i18n?.getMessage?.(key) || key;
    args.forEach((arg, idx) => {
      msg = msg.replace(new RegExp("\\$" + (idx + 1), "g"), String(arg));
    });
    return msg;
  }
  function applyI18n() {
    document.documentElement.lang = FORCE_EN ? "en" : (chrome.i18n?.getUILanguage?.() || "en");
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = t(el.dataset.i18n);
      if (val) el.textContent = val;
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const val = t(el.dataset.i18nTitle);
      if (val) el.title = val;
    });
  }
  document.addEventListener("DOMContentLoaded", async () => {
    await loadForcedLocale();
    applyI18n();
    const speedDisplay = document.querySelector("#current-speed-val");
    const speedSlider = document.querySelector("#speed-slider");
    const decreaseBtn = document.querySelector("#speed-decrease");
    const increaseBtn = document.querySelector("#speed-increase");
    const resetBtn = document.querySelector("#speed-reset");
    const presetButtons = document.querySelectorAll(".preset-pill");
    const rewindBtn = document.querySelector("#btn-rewind");
    const forwardBtn = document.querySelector("#btn-forward");
    const toggleHudBtn = document.querySelector("#btn-toggle-hud");
    const disableBtn = document.querySelector("#disable");
    const configBtn = document.querySelector("#config");
    const sidePanelBtn = document.querySelector("#btn-sidepanel");
    const isSidePanelMode = window.location.search.includes("mode=sidepanel");
    const hasSidePanelApi = Boolean(
      chrome.sidePanel?.open ||
      (typeof browser !== "undefined" && browser.sidebarAction?.open)
    );
    if ((isSidePanelMode || !hasSidePanelApi) && sidePanelBtn) {
      sidePanelBtn.style.display = "none";
    }
    const statusElement = document.querySelector("#status");
    const connectionStatus = document.querySelector("#connection-status");
    const pipBtn = document.querySelector("#btn-pip");
    const cinemaBtn = document.querySelector("#btn-cinema");
    const loopABtn = document.querySelector("#btn-loop-a");
    const loopBBtn = document.querySelector("#btn-loop-b");
    const loopClearBtn = document.querySelector("#btn-loop-clear");
    const audioGainSlider = document.querySelector("#audio-gain-slider");
    const audioGainVal = document.querySelector("#audio-gain-val");
    const audioCompBtn = document.querySelector("#btn-audio-comp");
    const audioMonoBtn = document.querySelector("#btn-audio-mono");
    const audioSkipBtn = document.querySelector("#btn-audio-skip");
    const speedLockBtn = document.querySelector("#btn-speed-lock");
    const savedTimePill = document.querySelector("#saved-time-pill");
    const audioResetBtn = document.querySelector("#btn-audio-reset");
    let currentSpeed = 1;
    let slowerStep = 0.1;
    let fasterStep = 0.1;
    let toastTimer = null;
    let audioFxState = { gain: 1, compressor: false, mono: false, skipSilence: false, speedLock: false };
    init();
    function init() {
      chrome.storage.sync.get(["enabled", "lastSpeed", "keyBindings"], (storage) => {
        const enabled = storage.enabled !== false;
        updateEnabledUI(enabled);
        if (storage.keyBindings && Array.isArray(storage.keyBindings)) {
          const slowerBinding = storage.keyBindings.find((kb) => kb.action === "slower");
          const fasterBinding = storage.keyBindings.find((kb) => kb.action === "faster");
          if (slowerBinding && typeof slowerBinding.value === "number") {
            slowerStep = slowerBinding.value;
            decreaseBtn.dataset.delta = -slowerStep;
            decreaseBtn.querySelector(".step-text").textContent = `-${slowerStep}`;
          }
          if (fasterBinding && typeof fasterBinding.value === "number") {
            fasterStep = fasterBinding.value;
            increaseBtn.dataset.delta = fasterStep;
            increaseBtn.querySelector(".step-text").textContent = `+${fasterStep}`;
          }
        }
        if (typeof storage.lastSpeed === "number" && Number.isFinite(storage.lastSpeed)) {
          currentSpeed = storage.lastSpeed;
        }
        checkActiveTabMedia();
        loadTabEnhancements();
        renderSavedTimePill();
        renderWhatsNewBanner();
        renderDomainPromoCard();
        updateSpeedDisplay(currentSpeed);
      });
      bindEvents();
    }
    function renderDomainPromoCard() {
      const card = document.querySelector("#domain-promo-card");
      const linkEl = document.querySelector("#domain-promo-link");
      const badgeEl = document.querySelector("#domain-promo-badge");
      const titleEl = document.querySelector("#domain-promo-title");
      const descEl = document.querySelector("#domain-promo-desc");
      const ctaEl = document.querySelector("#domain-promo-cta");
      const closeBtn = document.querySelector("#domain-promo-close");
      if (!card || !linkEl) return;

      const DISMISS_KEY = "bobo_speed_domain_promo_dismissed_until";
      const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;
      const isZh = !FORCE_EN && /^zh\b/i.test(chrome.i18n?.getUILanguage?.() || navigator.language || "");

      const pickPromo = (hostname) => {
        const host = String(hostname || "").toLowerCase();
        if (host === "bilibili.com" || host.endsWith(".bilibili.com")) {
          return {
            url: "https://tihub.com/bilibili",
            badge: isZh ? "B站" : "Bilibili",
            title: isZh ? "波波 B站下载助手" : "BoBo Bilibili Downloader",
            desc: isZh ? "一键无损下载 B 站视频与字幕" : "Lossless Bilibili video & subtitle downloader",
            cta: isZh ? "获取 ↗" : "Get ↗"
          };
        }
        if (host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be") {
          return {
            url: "https://crx8.com/cleantube",
            badge: "YouTube",
            title: "CleanTube & YouTube Comment Exporter",
            desc: isZh ? "YouTube 沉浸专注模式 & 评论一键导出" : "Distraction-free YouTube & comment export",
            cta: isZh ? "了解 ↗" : "Try ↗"
          };
        }
        if (host === "xiaohongshu.com" || host.endsWith(".xiaohongshu.com")) {
          return {
            url: "https://tihub.com/xhs-download",
            badge: isZh ? "小红书" : "RedNote",
            title: isZh ? "波波小红书下载助手" : "RedNote (XHS) Downloader",
            desc: isZh ? "无水印原图、实况图与高清视频一键保存" : "Watermark-free HD photos, Live Photos & videos",
            cta: isZh ? "获取 ↗" : "Get ↗"
          };
        }
        if (host === "douyin.com" || host.endsWith(".douyin.com")) {
          return {
            url: "https://tihub.com/dy",
            badge: isZh ? "抖音" : "Douyin",
            title: isZh ? "波波抖音运营助手" : "BoBo Douyin Assistant",
            desc: isZh ? "抖音批量互动、养号与运营效率神器" : "Douyin workflow & engagement helper",
            cta: isZh ? "了解 ↗" : "Try ↗"
          };
        }
        return {
          url: "https://tihub.com/tools",
          badge: isZh ? "推荐" : "Tools",
          title: isZh ? "波波效率工具矩阵" : "BoBo Productivity Suite",
          desc: isZh ? "探索更多免费浏览器效率插件与在线工具" : "More free browser extensions & web tools",
          cta: isZh ? "查看 ↗" : "Explore ↗"
        };
      };

      const renderForHost = (host) => {
        const promo = pickPromo(host);
        linkEl.href = promo.url;
        if (badgeEl) badgeEl.textContent = promo.badge;
        if (titleEl) titleEl.textContent = promo.title;
        if (descEl) descEl.textContent = promo.desc;
        if (ctaEl) ctaEl.textContent = promo.cta;
        if (closeBtn) closeBtn.title = isZh ? "7 天内不再提示" : "Hide for 7 days";
        card.style.display = "flex";
      };

      try {
        chrome.storage.local.get(DISMISS_KEY, (res) => {
          const until = Number(res?.[DISMISS_KEY] || 0);
          if (until && Date.now() < until) return;

          closeBtn?.addEventListener("click", () => {
            card.style.display = "none";
            chrome.storage.local.set({ [DISMISS_KEY]: Date.now() + DISMISS_MS });
          }, { once: true });

          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const tab = tabs?.[0];
            if (tab?.url) {
              try {
                renderForHost(new URL(tab.url).hostname);
                return;
              } catch {}
            }
            if (tab?.id) {
              try {
                chrome.tabs.sendMessage(tab.id, { type: "VSC_GET_HOST" }, (resp) => {
                  if (chrome.runtime.lastError || !resp?.host) {
                    renderForHost("");
                  } else {
                    renderForHost(resp.host);
                  }
                });
                return;
              } catch {}
            }
            renderForHost("");
          });
        });
      } catch {}
    }
    function renderWhatsNewBanner() {
      const banner = document.querySelector("#whats-new-banner");
      const closeBtn = document.querySelector("#whats-new-close");
      const linkEl = document.querySelector("#whats-new-link");
      if (!banner) return;
      try {
        chrome.storage.local.get(["boboWhatsNewVersion", "boboWhatsNewDismissed"], (res) => {
          const ver = res?.boboWhatsNewVersion;
          if (!ver || res?.boboWhatsNewDismissed === ver) return;
          banner.style.display = "flex";
          const dismiss = () => {
            banner.style.display = "none";
            chrome.storage.local.set({ boboWhatsNewDismissed: ver });
          };
          closeBtn?.addEventListener("click", dismiss, { once: true });
          linkEl?.addEventListener("click", dismiss, { once: true });
        });
      } catch {}
    }
    function renderSavedTimePill() {
      if (!savedTimePill) return;
      try {
        chrome.storage.local.get({ boboSpeedStats: {} }, (res) => {
          const totalMin = Math.floor((res?.boboSpeedStats?.savedSec || 0) / 60);
          if (totalMin < 1) {
            savedTimePill.style.display = "none";
            return;
          }
          const h = Math.floor(totalMin / 60);
          const m = totalMin % 60;
          const formatted = h > 0 ? `${h}h ${m}m` : `${m}m`;
          const tpl = t("savedTimeLabel");
          savedTimePill.textContent = tpl && tpl !== "savedTimeLabel"
            ? tpl.replace("$1", formatted)
            : `⏱ Saved ${formatted} with BoBo Speed`;
          savedTimePill.style.display = "block";
        });
      } catch {}
    }
    function updateAudioUI() {
      if (audioGainSlider) audioGainSlider.value = Math.round(audioFxState.gain * 100);
      if (audioGainVal) audioGainVal.textContent = `${Math.round(audioFxState.gain * 100)}%`;
      audioCompBtn?.classList.toggle("active", !!audioFxState.compressor);
      audioMonoBtn?.classList.toggle("active", !!audioFxState.mono);
      audioSkipBtn?.classList.toggle("active", !!audioFxState.skipSilence);
      speedLockBtn?.classList.toggle("active", !!audioFxState.speedLock);
    }
    function loadTabEnhancements() {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tabId = tabs?.[0]?.id;
        if (!tabId) return;
        const key = `vsc_tab_enh_${tabId}`;
        chrome.storage.local.get(key, (res) => {
          const st = res?.[key];
          if (!st) return;
          if (st.audioFx) {
            audioFxState = { ...audioFxState, ...st.audioFx };
            updateAudioUI();
          }
          cinemaBtn?.classList.toggle("active", !!st.cinemaActive);
          loopABtn?.classList.toggle("active", st.loopA === true);
          loopBBtn?.classList.toggle("active", st.loopB === true);
        });
      });
    }
    function saveTabEnhancements(patch) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tabId = tabs?.[0]?.id;
        if (!tabId) return;
        const key = `vsc_tab_enh_${tabId}`;
        chrome.storage.local.get(key, (res) => {
          chrome.storage.local.set({ [key]: { ...(res?.[key] || {}), ...patch } });
        });
      });
    }
    function checkActiveTabMedia() {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs || !tabs[0] || !tabs[0].id) {
          setOfflineStatus(t("statusUnconnected"));
          return;
        }
        const activeTab = tabs[0];
        if (activeTab.url && (activeTab.url.startsWith("chrome://") || activeTab.url.startsWith("edge://"))) {
          setOfflineStatus(t("statusSystemPage"));
          return;
        }
        chrome.scripting?.executeScript(
          {
            target: { tabId: activeTab.id },
            func: () => {
              const video = document.querySelector("video");
              if (video) {
                return { hasVideo: true, speed: video.playbackRate };
              }
              return { hasVideo: false };
            }
          },
          (results) => {
            if (chrome.runtime.lastError || !results || !results[0] || !results[0].result) {
              setReadyStatus(t("statusReady"));
              return;
            }
            const res = results[0].result;
            if (res.hasVideo && typeof res.speed === "number") {
              currentSpeed = res.speed;
              updateSpeedDisplay(currentSpeed);
              setOnlineStatus(t("statusPlaying"));
              try {
                chrome.runtime.sendMessage({ type: "VSC_UPDATE_BADGE", speed: currentSpeed });
              } catch {
              }
            } else {
              setReadyStatus(t("statusPageReady"));
            }
          }
        );
      });
    }
    function setOnlineStatus(text) {
      if (!connectionStatus) return;
      connectionStatus.querySelector(".pulse-dot").style.backgroundColor = "#10B981";
      connectionStatus.querySelector(".pulse-dot").style.boxShadow = "0 0 8px #10B981";
      connectionStatus.querySelector(".status-text").textContent = text;
    }
    function setReadyStatus(text) {
      if (!connectionStatus) return;
      connectionStatus.querySelector(".pulse-dot").style.backgroundColor = "#0EA5E9";
      connectionStatus.querySelector(".pulse-dot").style.boxShadow = "0 0 8px #0EA5E9";
      connectionStatus.querySelector(".status-text").textContent = text;
    }
    function setOfflineStatus(text) {
      if (!connectionStatus) return;
      connectionStatus.querySelector(".pulse-dot").style.backgroundColor = "#94A3B8";
      connectionStatus.querySelector(".pulse-dot").style.boxShadow = "none";
      connectionStatus.querySelector(".status-text").textContent = text;
    }
    function updateSpeedDisplay(speed) {
      const formatted = Number(speed).toFixed(2);
      speedDisplay.textContent = formatted;
      speedSlider.value = Math.min(Math.max(speed, 0.25), 4).toFixed(2);
      presetButtons.forEach((btn) => {
        const presetVal = parseFloat(btn.dataset.speed);
        const isMatch = Math.abs(presetVal - speed) < 0.04;
        btn.classList.toggle("active", isMatch);
      });
    }
    function showToast(msg) {
      if (!statusElement) return;
      statusElement.textContent = msg;
      statusElement.classList.remove("hide");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        statusElement.classList.add("hide");
      }, 1800);
    }
    function updateEnabledUI(enabled) {
      disableBtn.classList.toggle("disabled", !enabled);
      disableBtn.title = enabled ? t("extEnabledTitle") : t("extDisabledTitle");
    }
    function sendSpeedCommand(type, payload) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, { type, payload });
        }
      });
      if (payload && typeof payload.speed === "number") {
        currentSpeed = payload.speed;
        updateSpeedDisplay(currentSpeed);
        chrome.storage.sync.set({ lastSpeed: currentSpeed });
        try {
          chrome.runtime.sendMessage({ type: "VSC_UPDATE_BADGE", speed: currentSpeed });
        } catch {
        }
      }
    }
    function bindEvents() {
      speedSlider.addEventListener("input", (e) => {
        const targetSpeed = parseFloat(e.target.value);
        currentSpeed = targetSpeed;
        speedDisplay.textContent = targetSpeed.toFixed(2);
        sendSpeedCommand(MessageTypes.SET_SPEED, { speed: targetSpeed });
      });
      decreaseBtn.addEventListener("click", () => {
        const delta = parseFloat(decreaseBtn.dataset.delta) || -0.1;
        currentSpeed = Math.max(0.1, +(currentSpeed + delta).toFixed(2));
        sendSpeedCommand(MessageTypes.SET_SPEED, { speed: currentSpeed });
        showToast(t("toastSpeed", currentSpeed.toFixed(2)));
      });
      increaseBtn.addEventListener("click", () => {
        const delta = parseFloat(increaseBtn.dataset.delta) || 0.1;
        currentSpeed = Math.min(16, +(currentSpeed + delta).toFixed(2));
        sendSpeedCommand(MessageTypes.SET_SPEED, { speed: currentSpeed });
        showToast(t("toastSpeed", currentSpeed.toFixed(2)));
      });
      resetBtn.addEventListener("click", () => {
        currentSpeed = 1;
        sendSpeedCommand(MessageTypes.SET_SPEED, { speed: 1 });
        showToast(t("toastReset"));
      });
      presetButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const speed = parseFloat(btn.dataset.speed);
          sendSpeedCommand(MessageTypes.SET_SPEED, { speed });
          showToast(t("toastSwitched", speed));
        });
      });
      function performSeek(seconds) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (!tabs[0]?.id) return;
          const tabId = tabs[0].id;
          chrome.tabs.sendMessage(tabId, {
            type: "VSC_SEEK",
            payload: { seconds }
          });
          chrome.scripting?.executeScript({
            target: { tabId, allFrames: true },
            func: (sec) => {
              try {
                const moviePlayer = document.getElementById("movie_player");
                if (moviePlayer && typeof moviePlayer.seekBy === "function") {
                  moviePlayer.seekBy(sec);
                  return;
                }
              } catch {
              }
              function getAllVideos(root) {
                let list = Array.from(root.querySelectorAll("video"));
                const all = root.querySelectorAll("*");
                for (const el of all) {
                  if (el.shadowRoot) {
                    list = list.concat(getAllVideos(el.shadowRoot));
                  }
                }
                return list;
              }
              const videos = getAllVideos(document);
              videos.forEach((v) => {
                try {
                  let target = v.currentTime + sec;
                  if (Number.isFinite(v.duration) && v.duration > 0) {
                    target = Math.max(0, Math.min(v.duration, target));
                  } else {
                    target = Math.max(0, target);
                  }
                  if (typeof v.fastSeek === "function") {
                    v.fastSeek(target);
                  }
                  v.currentTime = target;
                  v.dispatchEvent(new Event("seeking", { bubbles: true }));
                  v.dispatchEvent(new Event("timeupdate", { bubbles: true }));
                } catch {
                }
              });
            },
            args: [seconds]
          });
        });
      }
      rewindBtn.addEventListener("click", () => {
        performSeek(-10);
        showToast(t("toastRewind10"));
      });
      forwardBtn.addEventListener("click", () => {
        performSeek(10);
        showToast(t("toastForward10"));
      });
      toggleHudBtn.addEventListener("click", () => {
        sendSpeedCommand(MessageTypes.TOGGLE_DISPLAY);
        showToast(t("toastToggleHud"));
      });
      disableBtn.addEventListener("click", () => {
        const isCurrentlyEnabled = !disableBtn.classList.contains("disabled");
        const nextState = !isCurrentlyEnabled;
        chrome.storage.sync.set({ enabled: nextState }, () => {
          updateEnabledUI(nextState);
          showToast(nextState ? t("toastExtActivated") : t("toastExtDisabled"));
        });
      });
      configBtn.addEventListener("click", () => {
        chrome.runtime.openOptionsPage();
      });
      sidePanelBtn?.addEventListener("click", async () => {
        try {
          if (chrome.sidePanel?.open) {
            const win = await chrome.windows.getCurrent();
            if (win?.id) {
              await chrome.sidePanel.open({ windowId: win.id });
              window.close();
            }
          } else if (typeof browser !== "undefined" && browser.sidebarAction?.open) {
            await browser.sidebarAction.open();
            window.close();
          }
        } catch {
        }
      });
      pipBtn?.addEventListener("click", () => {
        sendSpeedCommand(MessageTypes.TOGGLE_PIP);
        showToast(t("toastPip"));
      });
      cinemaBtn?.addEventListener("click", () => {
        const next = !cinemaBtn.classList.contains("active");
        cinemaBtn.classList.toggle("active", next);
        saveTabEnhancements({ cinemaActive: next });
        sendSpeedCommand(MessageTypes.TOGGLE_CINEMA);
        showToast(t("toastCinema"));
      });
      loopABtn?.addEventListener("click", () => {
        loopABtn.classList.add("active");
        saveTabEnhancements({ loopA: true });
        sendSpeedCommand(MessageTypes.LOOP_ACTION, { op: "a" });
        showToast(t("toastLoopA"));
      });
      loopBBtn?.addEventListener("click", () => {
        loopABtn?.classList.add("active");
        loopBBtn.classList.add("active");
        saveTabEnhancements({ loopA: true, loopB: true });
        sendSpeedCommand(MessageTypes.LOOP_ACTION, { op: "b" });
        showToast(t("toastLoopB"));
      });
      loopClearBtn?.addEventListener("click", () => {
        loopABtn?.classList.remove("active");
        loopBBtn?.classList.remove("active");
        saveTabEnhancements({ loopA: false, loopB: false });
        sendSpeedCommand(MessageTypes.LOOP_ACTION, { op: "clear" });
        showToast(t("toastLoopClear"));
      });
      const pushAudioFx = () => {
        updateAudioUI();
        saveTabEnhancements({ audioFx: audioFxState });
        sendSpeedCommand(MessageTypes.SET_AUDIO_FX, audioFxState);
      };
      audioGainSlider?.addEventListener("input", (e) => {
        audioFxState.gain = parseInt(e.target.value, 10) / 100;
        pushAudioFx();
      });
      audioCompBtn?.addEventListener("click", () => {
        audioFxState.compressor = !audioFxState.compressor;
        pushAudioFx();
      });
      audioMonoBtn?.addEventListener("click", () => {
        audioFxState.mono = !audioFxState.mono;
        pushAudioFx();
      });
      audioSkipBtn?.addEventListener("click", () => {
        audioFxState.skipSilence = !audioFxState.skipSilence;
        pushAudioFx();
      });
      speedLockBtn?.addEventListener("click", () => {
        audioFxState.speedLock = !audioFxState.speedLock;
        pushAudioFx();
      });
      audioResetBtn?.addEventListener("click", () => {
        audioFxState = { gain: 1, compressor: false, mono: false, skipSilence: false, speedLock: false };
        pushAudioFx();
        showToast(t("toastAudioReset"));
      });
    }
  });
})();

// === 波波倍速 满意度与留评引导 ===
(() => {
  // v2：换 key 让 v1 中点到 Edge 404 死链而被标记 dismissed 的用户重新看到一次
  const KEY = 'bobo_speed_review_v2';
  const STATS_KEY = 'boboSpeedStats'; // 由 content-bridge.js 写入：{ savedSec, days, lastDay }
  const COOLDOWN = 3 * 24 * 60 * 60 * 1000; // 点“稍后”后的冷却期
  const MIN_ACTIVE_DAYS = 3;  // 有倍速播放的天数达到 3 天才显示
  const LEGACY_MIN_OPENS = 6; // 兼容：打开弹窗累计 6 次也算达标（覆盖统计不到的 ShadowDOM 播放器）
  const MAX_ROUNDS = 4;       // 每个用户最多 4 轮
  const IGNORE_LIMIT = 5;     // 看到但不点任何按钮累计 5 次，算一轮
  const SAVED_MIN_TO_SHOW = 10; // 节省 ≥10 分钟才在文案里展示
  const CHROME_URL = 'https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa/reviews';
  const EDGE_URL = 'https://microsoftedge.microsoft.com/addons/detail/kaephlignbhbmcpgnpnbodnbphehamlh';
  const ACCENT = '#0ea5e9';
  const FORCE_EN = false;
  let forcedMessages = null;
  const msg = (k, subs) => {
    const forced = forcedMessages?.[k]?.message;
    if (forced) return forced.replace(/\$[A-Z_]+\$/g, () => String(subs?.[0] ?? ''));
    return chrome.i18n?.getMessage?.(k, subs) || k;
  };
  const TWO_STEP = true;

  async function getState() {
    try {
      const res = await chrome.storage.local.get(KEY);
      return res[KEY] || {};
    } catch { return null; }
  }

  async function shouldShow() {
    try {
      const st = await getState();
      if (!st || st.dismissed) return false;
      if ((st.rounds || 0) >= MAX_ROUNDS) return false;
      if (st.lastShownAt && Date.now() - st.lastShownAt < COOLDOWN) return false;
      const res = await chrome.storage.local.get({ [STATS_KEY]: {}, boboSpeedUseCount: 0 });
      const days = res[STATS_KEY]?.days || 0;
      return days >= MIN_ACTIVE_DAYS || (res.boboSpeedUseCount || 0) >= LEGACY_MIN_OPENS;
    } catch { return false; }
  }

  async function getDesc() {
    try {
      const res = await chrome.storage.local.get({ [STATS_KEY]: {} });
      const minutes = Math.floor((res[STATS_KEY]?.savedSec || 0) / 60);
      if (minutes >= 48 * 60) return msg('reviewDescSavedDays', [String(Math.floor(minutes / 1440))]);
      if (minutes >= 120) return msg('reviewDescSavedHours', [String(Math.floor(minutes / 60))]);
      if (minutes >= SAVED_MIN_TO_SHOW) return msg('reviewDescSaved', [String(minutes)]);
    } catch {}
    return msg('reviewDesc');
  }

  // 结束一轮：进入冷却期
  function endRound(st) {
    return { rounds: (st.rounds || 0) + 1, lastShownAt: Date.now(), ignored: 0 };
  }

  async function markState(patch) {
    try {
      const res = await chrome.storage.local.get(KEY);
      await chrome.storage.local.set({ [KEY]: { ...(res[KEY] || {}), ...patch } });
    } catch {}
  }

  async function showReviewWidget() {
    if (document.getElementById('bobo-review-widget')) return;
    if (!(await shouldShow())) return;
    if (FORCE_EN && !forcedMessages) {
      try {
        const res = await fetch(chrome.runtime.getURL('_locales/en/messages.json'));
        forcedMessages = await res.json();
      } catch {}
    }
    const TITLE = msg('reviewTitle');
    const DESC = await getDesc();
    // 只记“看到”的次数；不点按钮不进入冷却，下次打开弹窗继续显示，累计 IGNORE_LIMIT 次才算一轮
    const st = (await getState()) || {};
    const ignored = (st.ignored || 0) + 1;
    await markState(ignored >= IGNORE_LIMIT ? endRound(st) : { ignored });

    const box = document.createElement('div');
    box.id = 'bobo-review-widget';
    box.style.cssText = 'margin:8px 0 4px;padding:8px 10px;border-radius:8px;background:#fff8f6;border:1px solid #fed7aa;font-size:11px;line-height:1.45;color:#1f2937;';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <strong style="font-size:12px;">${TITLE}</strong>
        <button type="button" data-act="dismiss" title="${msg('reviewDismissTitle')}" style="border:none;background:none;color:#9ca3af;cursor:pointer;font-size:14px;line-height:1;">×</button>
      </div>
      <div data-role="desc" style="color:#6b7280;margin-top:3px;">${DESC}</div>
      <div data-role="step1" style="display:flex;gap:6px;margin-top:7px;flex-wrap:wrap;">
        <button type="button" data-act="rate" style="border:none;border-radius:5px;padding:4px 8px;font-size:11px;font-weight:600;background:${ACCENT};color:#fff;cursor:pointer;">${TWO_STEP ? msg('reviewRateBtnTwoStep') : msg('reviewRateBtn')}</button>
        ${TWO_STEP ? `<button type="button" data-act="issue" style="border:1px solid #e5e7eb;border-radius:5px;padding:4px 8px;font-size:11px;background:#fff;color:#4b5563;cursor:pointer;">${msg('reviewIssueBtn')}</button>` : ''}
        <button type="button" data-act="later" style="border:1px solid #e5e7eb;border-radius:5px;padding:4px 8px;font-size:11px;background:#fff;color:#6b7280;cursor:pointer;">${msg('reviewLaterBtn')}</button>
      </div>
      <div data-role="step2" style="display:none;gap:6px;margin-top:7px;">
        <button type="button" data-act="options" style="border:none;border-radius:5px;padding:4px 8px;font-size:11px;font-weight:600;background:${ACCENT};color:#fff;cursor:pointer;">${msg('reviewOptionsBtn')}</button>
        <button type="button" data-act="dismiss" style="border:1px solid #e5e7eb;border-radius:5px;padding:4px 8px;font-size:11px;background:#fff;color:#6b7280;cursor:pointer;">${msg('reviewCloseBtn')}</button>
      </div>
    `;
    box.addEventListener('click', async (e) => {
      const act = e.target?.closest?.('button')?.dataset?.act;
      if (!act) return;
      if (act === 'rate') {
        await markState({ dismissed: true });
        const isEdge = /\bEdg\//.test(navigator.userAgent) && EDGE_URL;
        chrome.tabs.create({ url: isEdge ? EDGE_URL : CHROME_URL });
        box.remove();
      } else if (act === 'issue') {
        box.querySelector('[data-role="desc"]').textContent = msg('reviewIssueDesc');
        box.querySelector('[data-role="step1"]').style.display = 'none';
        box.querySelector('[data-role="step2"]').style.display = 'flex';
      } else if (act === 'options') {
        await markState({ dismissed: true });
        chrome.runtime.openOptionsPage?.();
        box.remove();
      } else if (act === 'later') {
        await markState(endRound((await getState()) || {}));
        box.remove();
      } else if (act === 'dismiss') {
        await markState({ dismissed: true });
        box.remove();
      }
    });
    const anchor = document.querySelector('.quick-actions-bar');
    if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(box, anchor);
    else document.body.appendChild(box);
  }

  chrome.storage.local.get({ boboSpeedUseCount: 0 }, (d) => {
    const next = (d.boboSpeedUseCount || 0) + 1;
    chrome.storage.local.set({ boboSpeedUseCount: next }, () => showReviewWidget());
  });
})();
