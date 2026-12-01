# ⚡ 波波倍速 (BoBo Speed) - 全网视频倍速播放器与网页加速器

<div align="center">

<p>
  <a href="README.md">English</a> | <strong>简体中文</strong>
</p>

[![CRX8 Ecosystem](https://img.shields.io/badge/Powered%20by-CRX8.com-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white)](https://crx8.com)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-官方一键安装-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa)
[![Microsoft Edge](https://img.shields.io/badge/Edge%20Add--ons-微软商店安装-0078d7?style=for-the-badge&logo=microsoftedge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/a8638e0e-4e17-4d6e-9f61-e4fab9e750e9)
[![GitHub Release](https://img.shields.io/badge/Release-国内离线包下载-10b981?style=for-the-badge&logo=github&logoColor=white)](https://github.com/crx8-com/bobo-speed-dev/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

**[CRX8 (https://crx8.com)](https://crx8.com)** 官方开源项目 • 专为 Chrome / Edge / Chromium 打造的高性能 HTML5 视频倍速控制器

[🌐 访问 CRX8 官方插件站](https://crx8.com) • [🚀 Chrome 商店安装 (推荐)](https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa) • [⚡ Edge 商店安装](https://microsoftedge.microsoft.com/addons/detail/a8638e0e-4e17-4d6e-9f61-e4fab9e750e9) • [📦 GitHub 离线包下载](https://github.com/crx8-com/bobo-speed-dev/releases)

</div>

---

> [!TIP]
> **🚀 针对 2026 全网最新网页播放器持续优化维护**：彻底突破网页播放器原生最高仅 2.0x 的硬编码限制！支持 `0.1x ~ 16.0x` 任意无级调速、键盘快捷键盲操、快进快退与**浏览器图标角标（Live Badge）毫秒级联动**。无论是 B站追番、YouTube 高清学习、高校网课刷课（慕课/学习通/智慧树/高校邦），还是夸克/百度网盘在线视频，一键极速起飞！

---

### 💡 快速上手：选择适合您的调速方案（门槛反衬漏斗）

| 方案 | 适合人群 | 功能亮点与局限 | 操作途径 |
| :--- | :--- | :--- | :--- |
| **🥇 浏览器扩展 (强烈推荐)** | 大学生刷课 / 考研备考 / 自媒体运营 / 全网追剧极客 | **100% 网页兼容**、无视跨域 iframe/ShadowDOM 限制、**全套全局快捷键**盲操、记忆倍速、**图标右上角实时速度角标** | [👉 点击前往 Chrome 商店一键安装](https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa)<br>*(国内用户可直接下载下方的 [Release 离线包](#-国内离线安装指南无需访问应用商店))* |
| **🥈 控制台/书签脚本 (临时体验)** | 前端开发者 / 极客免安装体验 | 免安装插件，但**每次页面刷新/切集直接失效**，遇到跨域 iframe 网课**报错无法穿透**，且无快捷键支持 | 复制运行 [`quick_speed.js`](quick_speed.js) 中的代码或书签脚本 |
| **🥉 本地 Python CLI (离线压制)** | 视频剪辑师 / 自动化脚本爱好者 | 仅支持**已下载到本地**的视频文件批量压制变速，需安装 Python 3 与 FFmpeg 环境 | 运行 `python3 cli_speed_adjuster.py -i <视频目录> -s 2.0` |

---

### 🆚 为什么选择波波倍速？（与其他调速工具深度对比）

| 功能特性 | 几年前老旧未维护插件 (如经典原版) | 浏览器 F12 控制台 / Bookmarklet | 波波倍速 (BoBo Speed - 本扩展) |
| :--- | :--- | :--- | :--- |
| **UI 交互美学** | ❌ 停留在十年前粗暴表单，排版杂乱 | ❌ 无任何可视化 UI 界面 | ✅ **现代亮色科技风 (Light Tech-Chic)** Bento 极简卡片面板 |
| **图标实时角标 (Live Badge)** | ❌ 无角标显示，无法感知当前倍速 | ❌ 不支持 | ✅ **右上角图标毫秒级同步当前倍速** (如 `1.5`, `2.0`, `16`) |
| **Mini Media Hub 动态弹窗** | ❌ 静态灰色方块，无播放状态反馈 | ❌ 不支持 | ✅ **等宽 HUD 数码读数、连接感知呼吸灯、0.1 步进胶囊** |
| **跨域与复杂沙箱穿透** | ⚠️ 遇到部分嵌套 iframe / ShadowDOM 失效 | ❌ 彻底失效报错 | ✅ **双层 Isolated/Main 架构，稳定穿透各类网页播放器** |
| **快捷键盲操体验** | ⚠️ 快捷键录制繁琐，易与网页原生冲突 | ❌ 无键盘快捷键操控 | ✅ **Cyber 键帽快捷键中心，D/S/R/G/Z/X 毫秒响应** |
| **代码与运行开销** | ⚠️ 积攒数年冗余历史补丁与过时代码 | - | ✅ **原生零依赖架构，体积仅 ~400KB，0 内存浪费** |

---

## 🌟 核心特性与亮点

1. **实时倍速图标角标 (Badge 联动)**
   * 对标 *Global Speed*，在浏览器右上角扩展图标上实时呈现当前视频的播放倍速（如 `1.0`、`1.5`、`2.0`、`1.25`、`16` 等）。
   * 采用高对比度科技亮青蓝底色（`#0EA5E9`），支持在弹窗滑块、网页快捷键调速或切换标签页时毫秒级自动同步。

2. **现代化亮色科技风 Popup 弹窗 (Mini Media Hub)**
   * **动态连接感知灯**：绿色脉冲灯提示“媒体播放中”，青蓝灯提示“页面就绪”，灰度提示“系统页面”。
   * **超大 HUD 数码读数**：等宽数码字体展示当前倍速，支持 `0.25× ~ 4.00×` 无级平滑拖拽滑杆。
   * **步进微调与原速复位**：自带 `-0.1` / `+0.1` 触控胶囊，一键归位 `1.00×` 原速。
   * **快捷媒体动作**：内置一键快退 10 秒（⏪）、快进 10 秒（⏩）及显隐悬浮窗（👁️）。

3. **极致精简的 Options 设置中心**
   * **信息降噪**：移除了原版冗长复杂的正则表达式规则、难懂的自定义 CSS 注入与复杂的 FAQ 折叠。
   * **单页清爽架构**：去掉了复杂的 Tab 切换和导入导出下拉，顶栏直接配备高质感【保存配置】按钮。
   * **现代 iOS/macOS 风格 Switch 开关**：优雅管理记忆倍速、音频调速、默认隐藏浮层及独占按键模式。
   * **Cyber 键帽快捷键中心**：全套内置 9 组默认快捷键清晰排版，附带中文动作说明，点击键帽即可重新录制。

---

## ⌨️ 默认快捷键一览

| 动作 | 默认按键 | 功能说明 |
| :--- | :---: | :--- |
| **增加速度** | `D` | 每次递增 0.1× 倍速（长按连续加速） |
| **减慢速度** | `S` | 每次递减 0.1× 倍速 |
| **恢复原速** | `R` | 一键重置为 1.00× 正常播放 |
| **切换预设速度** | `G` | 快速切到常用速度（默认 1.8×，可在设置自定义） |
| **快退视频** | `Z` | 倒退 10 秒（时间跨度可在设置修改） |
| **快进视频** | `X` | 快进 10 秒 |
| **显隐悬浮窗** | `V` | 隐藏或唤出视频左上角的悬浮控制球 |
| **静音开关** | `M` | 一键静音 / 解除静音 |
| **暂停/播放** | `P` | 媒体播放与暂停切换 |

---

## 📦 国内离线安装指南（无需访问应用商店）

如果因网络原因无法直接打开 Chrome Web Store，可使用本项目打包好的 Release 离线包安装：

1. **下载离线压缩包**：
   * 前往 [Releases 页面](https://github.com/crx8-com/bobo-speed-dev/releases) 下载最新版的 `bobo-speed-v0.13.0.zip`。
   * 或在 [CRX8 官方镜像站](https://crx8.com) 一键免翻墙极速下载。
2. **解压文件**：
   * 将下载后的 `.zip` 压缩包解压到一个固定的文件夹（解压后请勿删除该文件夹）。
3. **加载到 Chrome / Edge**：
   * Chrome 浏览器打开 `chrome://extensions/`（Edge 打开 `edge://extensions/`）。
   * 打开右上角的 **【开发者模式】(Developer mode)** 开关。
   * 点击左上角 **【加载已解压的扩展程序】(Load unpacked)**，选择刚刚解压的文件夹即可完成安装！

---

## 🛠️ 开源单文件诱饵脚本使用说明

### 1. 网页控制台与书签脚本 (`quick_speed.js`)
不想安装任何工具时，可在浏览器按 `F12` 打开开发者控制台（Console），粘贴运行：
```javascript
document.querySelectorAll('video').forEach(v => v.playbackRate = 2.0);
```
> *注：该方法在页面跳转或遇到跨域嵌入视频时失效，日常使用建议直接安装波波倍速扩展。*

### 2. 本地视频批量压制 CLI (`cli_speed_adjuster.py`)
针对已下载到本地的网课录像或会议视频，可利用单文件 Python 脚本批量变速导出：
```bash
# 单视频转 2.0x 倍速
python3 cli_speed_adjuster.py -i input.mp4 -s 2.0

# 整个网课视频目录批量转换为 1.5x 倍速并导出到指定文件夹
python3 cli_speed_adjuster.py -i ./网课视频/ -s 1.5 -o ./倍速导出/
```

---

## 🎯 深度适配的热门场景与网站 (SEO 覆盖)

- 🎓 **高校网课与在线慕课**：中国大学MOOC (icourse163)、超星尔雅/学习通、智慧树 (Zhihuishu)、高校邦、学堂在线等平台突破播放器倍速锁。
- 📺 **综合视频与弹幕网站**：Bilibili (B站)、YouTube、爱奇艺、腾讯视频、优酷、AcFun、TikTok、Twitter/X。
- 💾 **云盘与离线播放**：夸克网盘、百度网盘网页版、阿里云盘、115网盘等在线视频 16x 极速追剧。
- 💼 **办公录屏与技术讲座**：Zoom 会议录像、腾讯会议录播、B站科技公开课、网易云课堂。

---

## 🎨 Logo 设计与规范

Logo 设计规范与视觉记录详见 [`LOGO_DESIGN.md`](LOGO_DESIGN.md)。

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).  
Part of the open-source browser extension ecosystem at [CRX8.com](https://crx8.com).
