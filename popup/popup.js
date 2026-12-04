(() => {
  // src/ui/popup/popup.js
  var MessageTypes = {
    SET_SPEED: "VSC_SET_SPEED",
    ADJUST_SPEED: "VSC_ADJUST_SPEED",
    RESET_SPEED: "VSC_RESET_SPEED",
    TOGGLE_DISPLAY: "VSC_TOGGLE_DISPLAY"
  };
  document.addEventListener("DOMContentLoaded", () => {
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
    const statusElement = document.querySelector("#status");
    const connectionStatus = document.querySelector("#connection-status");
    let currentSpeed = 1;
    let slowerStep = 0.1;
    let fasterStep = 0.1;
    let toastTimer = null;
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
        updateSpeedDisplay(currentSpeed);
      });
      bindEvents();
    }
    function checkActiveTabMedia() {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs || !tabs[0] || !tabs[0].id) {
          setOfflineStatus("\u672A\u8FDE\u63A5");
          return;
        }
        const activeTab = tabs[0];
        if (activeTab.url && (activeTab.url.startsWith("chrome://") || activeTab.url.startsWith("edge://"))) {
          setOfflineStatus("\u7CFB\u7EDF\u9875\u9762");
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
              setReadyStatus("\u5C31\u7EEA");
              return;
            }
            const res = results[0].result;
            if (res.hasVideo && typeof res.speed === "number") {
              currentSpeed = res.speed;
              updateSpeedDisplay(currentSpeed);
              setOnlineStatus("\u5A92\u4F53\u64AD\u653E\u4E2D");
              try {
                chrome.runtime.sendMessage({ type: "VSC_UPDATE_BADGE", speed: currentSpeed });
              } catch {
              }
            } else {
              setReadyStatus("\u9875\u9762\u5C31\u7EEA");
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
      disableBtn.title = enabled ? "\u6269\u5C55\u5DF2\u542F\u7528 (\u70B9\u51FB\u7981\u7528)" : "\u6269\u5C55\u5DF2\u7981\u7528 (\u70B9\u51FB\u542F\u7528)";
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
        showToast(`\u901F\u5EA6: ${currentSpeed.toFixed(2)}\xD7`);
      });
      increaseBtn.addEventListener("click", () => {
        const delta = parseFloat(increaseBtn.dataset.delta) || 0.1;
        currentSpeed = Math.min(16, +(currentSpeed + delta).toFixed(2));
        sendSpeedCommand(MessageTypes.SET_SPEED, { speed: currentSpeed });
        showToast(`\u901F\u5EA6: ${currentSpeed.toFixed(2)}\xD7`);
      });
      resetBtn.addEventListener("click", () => {
        currentSpeed = 1;
        sendSpeedCommand(MessageTypes.SET_SPEED, { speed: 1 });
        showToast("\u5DF2\u91CD\u7F6E\u4E3A 1.00\xD7 \u539F\u901F");
      });
      presetButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const speed = parseFloat(btn.dataset.speed);
          sendSpeedCommand(MessageTypes.SET_SPEED, { speed });
          showToast(`\u5DF2\u5207\u6362\u81F3 ${speed}\xD7`);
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
        showToast("\u5FEB\u9000 10 \u79D2 \u23EA");
      });
      forwardBtn.addEventListener("click", () => {
        performSeek(10);
        showToast("\u5FEB\u8FDB 10 \u79D2 \u23E9");
      });
      toggleHudBtn.addEventListener("click", () => {
        sendSpeedCommand(MessageTypes.TOGGLE_DISPLAY);
        showToast("\u5207\u6362\u60AC\u6D6E\u63A7\u5236\u5668\u663E\u793A");
      });
      disableBtn.addEventListener("click", () => {
        const isCurrentlyEnabled = !disableBtn.classList.contains("disabled");
        const nextState = !isCurrentlyEnabled;
        chrome.storage.sync.set({ enabled: nextState }, () => {
          updateEnabledUI(nextState);
          showToast(nextState ? "\u6269\u5C55\u5DF2\u6FC0\u6D3B" : "\u6269\u5C55\u5DF2\u505C\u7528 (\u9700\u5237\u65B0\u751F\u6548)");
        });
      });
      configBtn.addEventListener("click", () => {
        chrome.runtime.openOptionsPage();
      });
    }
  });
})();

// === 波波倍速 满意度与留评引导 ===
(() => {
  const KEY = 'bobo_speed_review_v1';
  const COOLDOWN = 7 * 24 * 60 * 60 * 1000;
  const CHROME_URL = 'https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa/reviews';
  const EDGE_URL = 'https://microsoftedge.microsoft.com/addons/detail/a8638e0e-4e17-4d6e-9f61-e4fab9e750e9';
  const ACCENT = '#0ea5e9';
  const TITLE = '⚡ 波波倍速用得顺手吗？';
  const DESC = '纯净无广告、开源免费，给个 5 星好评就是最大的支持！';
  const TWO_STEP = false;

  async function shouldShow() {
    try {
      const res = await chrome.storage.local.get(KEY);
      const st = res[KEY] || {};
      if (st.dismissed) return false;
      if (st.lastShownAt && Date.now() - st.lastShownAt < COOLDOWN) return false;
      return true;
    } catch { return false; }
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
    await markState({ lastShownAt: Date.now() });

    const box = document.createElement('div');
    box.id = 'bobo-review-widget';
    box.style.cssText = 'margin:8px 0 4px;padding:8px 10px;border-radius:8px;background:#fff8f6;border:1px solid #fed7aa;font-size:11px;line-height:1.45;color:#1f2937;';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <strong style="font-size:12px;">${TITLE}</strong>
        <button type="button" data-act="dismiss" title="不再提示" style="border:none;background:none;color:#9ca3af;cursor:pointer;font-size:14px;line-height:1;">×</button>
      </div>
      <div data-role="desc" style="color:#6b7280;margin-top:3px;">${DESC}</div>
      <div data-role="step1" style="display:flex;gap:6px;margin-top:7px;flex-wrap:wrap;">
        <button type="button" data-act="rate" style="border:none;border-radius:5px;padding:4px 8px;font-size:11px;font-weight:600;background:${ACCENT};color:#fff;cursor:pointer;">${TWO_STEP ? '👍 挺顺手，给个好评' : '⭐ 给个 5 星好评'}</button>
        ${TWO_STEP ? '<button type="button" data-act="issue" style="border:1px solid #e5e7eb;border-radius:5px;padding:4px 8px;font-size:11px;background:#fff;color:#4b5563;cursor:pointer;">💬 遇到问题</button>' : ''}
        <button type="button" data-act="later" style="border:1px solid #e5e7eb;border-radius:5px;padding:4px 8px;font-size:11px;background:#fff;color:#6b7280;cursor:pointer;">稍后</button>
      </div>
      <div data-role="step2" style="display:none;gap:6px;margin-top:7px;">
        <button type="button" data-act="options" style="border:none;border-radius:5px;padding:4px 8px;font-size:11px;font-weight:600;background:${ACCENT};color:#fff;cursor:pointer;">去设置 / 反馈</button>
        <button type="button" data-act="dismiss" style="border:1px solid #e5e7eb;border-radius:5px;padding:4px 8px;font-size:11px;background:#fff;color:#6b7280;cursor:pointer;">关闭</button>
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
        box.querySelector('[data-role="desc"]').textContent = '抱歉带来不便，可发邮件至 support@tihub.com 或在设置页复制诊断日志联系我们排查。';
        box.querySelector('[data-role="step1"]').style.display = 'none';
        box.querySelector('[data-role="step2"]').style.display = 'flex';
      } else if (act === 'options') {
        await markState({ dismissed: true });
        chrome.runtime.openOptionsPage?.();
        box.remove();
      } else if (act === 'later') {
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
    chrome.storage.local.set({ boboSpeedUseCount: next });
    if (next >= 6) showReviewWidget();
  });
})();

// === 波波倍速 Cross-Promo：用倍速的流量带其他产品 ===
// 弹窗底部常驻“更多波波工具”区：下载助手（免费、与看视频场景最相关）+ 小红书获客助手（旗舰）
// + 查看全部（tihub.com 矩阵页）。点一次就关掉的 × 会记下来，以后不再显示，不打扰。
// 链接统一走 tihub.com 产品页（Chrome / Edge 两端通用，不用各找商店 GUID），带 UTM 方便在
// Cloudflare 里看引流效果。打开方式沿用上面留评引导的 chrome.tabs.create，不新增权限。
(() => {
  const KEY = 'bobo_speed_crosspromo_v1';
  const section = document.getElementById('cross-promo');
  if (!section) return;

  // 以前关过就不再显示
  chrome.storage.local.get(KEY, (res) => {
    if (res[KEY] && res[KEY].dismissed) {
      section.remove();
    }
  });

  // 关闭按钮：记下来，以后不再显示
  const dismissBtn = document.getElementById('cross-promo-dismiss');
  dismissBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    chrome.storage.local.set({ [KEY]: { dismissed: true } });
    section.remove();
  });

  // 点产品行 / 查看全部：在新标签页打开 tihub 产品页
  section.addEventListener('click', (e) => {
    const link = e.target?.closest?.('a[data-href]');
    if (!link) return;
    e.preventDefault();
    chrome.tabs.create({ url: link.dataset.href });
  });
})();
