/**
 * 波波倍速 (BoBo Speed) - 极简网页视频调速单文件脚本 / Bookmarklet 书签脚本
 * =========================================================================
 * 💡 提示与局限性声明：
 * 控制台代码和书签脚本虽然免安装，但在日常使用中存在以下致命缺陷：
 * 1. 页面每次刷新、跳转下一集必须重新打开 F12 控制台手动粘贴运行；
 * 2. 无法穿透复杂的嵌套 iframe（如很多网课、慕课、嵌入式播放器）；
 * 3. 缺乏键盘快捷键（D/S/R/G）盲操与浏览器右上角实时速度角标（Badge）。
 *
 * 👉 想要 100% 网页兼容、开箱即用、快捷键秒切、记忆倍速？
 * 强烈推荐安装官方浏览器扩展【波波倍速】：
 * Chrome 商店安装: https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa
 * Edge 商店安装:   https://microsoftedge.microsoft.com/addons/detail/a8638e0e-4e17-4d6e-9f61-e4fab9e750e9
 * 官方网站:       https://crx8.com
 * =========================================================================
 */

(function () {
  const TARGET_SPEED = 2.0; // 默认目标倍速，可按需修改为 1.5, 2.5, 3.0, 16.0 等

  function setAllVideosSpeed(speed) {
    let count = 0;

    // 1. 检索当前页面的所有 video 元素
    const videos = document.querySelectorAll('video');
    videos.forEach((video) => {
      try {
        video.playbackRate = speed;
        count++;
      } catch (e) {
        console.warn('调节视频倍速失败:', e);
      }
    });

    // 2. 尝试穿透同源 iframe
    const iframes = document.querySelectorAll('iframe');
    iframes.forEach((iframe) => {
      try {
        const frameDoc = iframe.contentDocument || iframe.contentWindow.document;
        if (frameDoc) {
          const frameVideos = frameDoc.querySelectorAll('video');
          frameVideos.forEach((video) => {
            video.playbackRate = speed;
            count++;
          });
        }
      } catch (e) {
        // 跨域 iframe 无法访问，直接静默跳过
      }
    });

    return count;
  }

  const affected = setAllVideosSpeed(TARGET_SPEED);

  if (affected > 0) {
    console.log(
      `%c[波波倍速]%c 已成功将页面中 ${affected} 个视频调整为 ${TARGET_SPEED}× 倍速！\n👉 想要无需每次按 F12、支持快捷键盲操？欢迎安装官方扩展: https://crx8.com`,
      'color: #0ea5e9; font-weight: bold;',
      'color: inherit;'
    );
  } else {
    console.warn(
      `%c[波波倍速]%c 未在当前页面检测到可直接操控的 <video> 标签。\n原因可能是视频嵌在跨域 iframe 或 ShadowDOM 中。\n👉 解决方案：请安装官方扩展【波波倍速】以穿透全部沙箱环境: https://crx8.com`,
      'color: #f43f5e; font-weight: bold;',
      'color: inherit;'
    );
  }
})();

/**
 * -------------------------------------------------------------------------
 * 附：书签脚本 (Bookmarklet) 一键代码
 * -------------------------------------------------------------------------
 * 将下面这行复制，新建浏览器书签，URL 粘贴此内容即可实现点击书签即调为 2.0x：
 * 
 * javascript:(function(){document.querySelectorAll('video').forEach(v=>v.playbackRate=2.0);console.log('波波倍速已生效');})();
 * -------------------------------------------------------------------------
 */
