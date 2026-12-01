# ⚡ BoBo Speed - HTML5 Video Speed Controller & Accelerator

<div align="center">

<p>
  <strong>English</strong> | <a href="README.zh-CN.md">简体中文</a>
</p>

[![CRX8 Ecosystem](https://img.shields.io/badge/Powered%20by-CRX8.com-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white)](https://crx8.com)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Install-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa)
[![Microsoft Edge](https://img.shields.io/badge/Edge%20Add--ons-Install-0078d7?style=for-the-badge&logo=microsoftedge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/a8638e0e-4e17-4d6e-9f61-e4fab9e750e9)
[![GitHub Release](https://img.shields.io/badge/Release-Offline%20ZIP-10b981?style=for-the-badge&logo=github&logoColor=white)](https://github.com/crx8-com/bobo-speed-dev/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

**[CRX8 (https://crx8.com)](https://crx8.com)** Official Open Source Project • Modern Manifest V3 HTML5 Video Speed Controller for Chrome, Edge, and Chromium-based browsers.

[🌐 Visit CRX8 Hub](https://crx8.com) • [🚀 Install from Chrome Web Store (Recommended)](https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa) • [⚡ Install from Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/a8638e0e-4e17-4d6e-9f61-e4fab9e750e9) • [📦 Offline ZIP Download](https://github.com/crx8-com/bobo-speed-dev/releases)

</div>

---

> [!TIP]
> **🚀 Continuously Maintained for 2026 Web Video Players**: Break native 2.0x playback limits! Supports `0.1x ~ 16.0x` stepless speed adjustments, hotkey blind-typing, instant fast-forward/rewind, and **real-time browser action badge (live speed indicator)**. Works seamlessly across YouTube, Bilibili, MOOC courses, Netflix, Vimeo, and cloud drive videos.

---

### 💡 Quick Start: Choose Your Speed Control Solution (Threshold Anchor Funnel)

| Method | Target Audience | Highlights & Limitations | Action |
| :--- | :--- | :--- | :--- |
| **🥇 Browser Extension (Recommended)** | Students, Researchers, Video binge-watchers, Power users | **100% Web Compatibility**, penetrates cross-origin iframes & ShadowDOM, **Full Hotkeys**, Speed Memory, **Live Icon Badge** | [👉 Install from Chrome Web Store](https://chromewebstore.google.com/detail/hefjfbkjdcnnfabcjinadgemanbkamaa)<br>*(Or download the [Offline ZIP Package](#-offline-manual-installation))* |
| **🥈 Console / Bookmarklet (Temporary)** | Frontend devs, quick testing | Zero installation, but **lost on page reload**, **fails on cross-origin iframes**, no keyboard hotkeys | Run code snippet in [`quick_speed.js`](quick_speed.js) |
| **🥉 Local Python CLI (Batch Video Speed)** | Video editors, script automators | Only supports **locally downloaded** video files via FFmpeg, requires Python 3 & FFmpeg environment | Run `python3 cli_speed_adjuster.py -i <video_dir> -s 2.0` |

---

### 🆚 Why BoBo Speed? (Comparison Matrix)

| Feature | Legacy Unmaintained Extensions | Console / Bookmarklet Script | BoBo Speed (This Extension) |
| :--- | :--- | :--- | :--- |
| **Modern UI & Aesthetic** | ❌ 10-year-old cluttered forms | ❌ No visual UI | ✅ **Light Tech-Chic Bento UI** with clean aesthetics |
| **Live Icon Badge** | ❌ No badge; cannot tell speed from icon | ❌ Not supported | ✅ **Real-time speed badge on icon** (e.g. `1.5`, `2.0`, `16`) |
| **Mini Media Hub (Popup UI)** | ❌ Static gray blocks, no playback feedback | ❌ Not supported | ✅ **HUD digital display, status breathing light, ±0.1 capsules** |
| **Cross-Origin & ShadowDOM** | ⚠️ Broken on nested iframes & modern web components | ❌ Completely fails | ✅ **Dual-world architecture (Isolated + Main)** |
| **Hotkey Workflow** | ⚠️ Clunky hotkey recording, site conflicts | ❌ No hotkey support | ✅ **Cyber keycap shortcuts center (`D`/`S`/`R`/`G`/`Z`/`X`)** |
| **Runtime Overhead** | ⚠️ Decades of accumulated tech debt | - | ✅ **Vanilla JS, 0 dependencies, ~400KB footprint** |

---

## 🌟 Highlights & Features

1. **Real-Time Icon Badge (Live Playback Speed Indicator)**
   - Displays the current playback speed directly on the browser extension icon (e.g. `1.0`, `1.5`, `2.0`, `1.25`, `16`).
   - High-contrast tech cyan badge background (`#0EA5E9`) with millisecond-level synchronization across tabs, popup adjustments, and in-page keyboard shortcuts.

2. **Modern Light Tech-Chic Mini Media Hub (Popup UI)**
   - **Dynamic Connection Indicator**: Pulsing green dot indicates active playback; cyan indicates ready; gray indicates idle system pages.
   - **HUD Monospace Speed Readout**: Ultra-smooth stepless slider supporting `0.25× ~ 4.00×` playback speed.
   - **Step Adjustments & Instant Reset**: Tactile capsules for `-0.1` / `+0.1` and one-click reset to `1.00×`.
   - **Media Quick Actions**: Rewind 10s (⏪), Fast Forward 10s (⏩), and toggle floating controller visibility (👁️).

3. **Streamlined Settings Center (Options)**
   - **Noise-Free Design**: Removed cluttered regex rules and confusing legacy CSS overrides for a pure, distraction-free experience.
   - **Clean Bento Architecture**: Modern iOS/macOS toggle switches for speed memory, audio pitch correction, floating layer visibility, and keyboard capture modes.
   - **Cyber Keycap Shortcut Center**: Pre-configured with 9 intuitive default hotkeys, easily remapped with a single click.

---

## ⌨️ Default Keyboard Shortcuts

| Action | Shortcut | Description |
| :--- | :---: | :--- |
| **Increase Speed** | `D` | Step speed up by +0.1× (press & hold for continuous speedup) |
| **Decrease Speed** | `S` | Step speed down by -0.1× |
| **Reset Speed** | `R` | Reset playback speed to 1.00× |
| **Toggle Preset Speed** | `G` | Switch between 1.0× and custom preset (default: 1.8×) |
| **Rewind Video** | `Z` | Rewind by 10 seconds (configurable in settings) |
| **Fast Forward** | `X` | Fast forward by 10 seconds |
| **Toggle Floating HUD** | `V` | Show or hide in-video overlay controller |
| **Mute / Unmute** | `M` | Toggle audio mute status |
| **Pause / Play** | `P` | Toggle video playback / pause |

---

## 📦 Offline Manual Installation (No Web Store Required)

For users who cannot access Chrome Web Store due to regional network restrictions:

1. **Download Release Package**:
   - Download the latest `bobo-speed-v0.13.0.zip` from [Releases](https://github.com/crx8-com/bobo-speed-dev/releases).
2. **Unzip**:
   - Unpack the archive into a permanent folder.
3. **Load in Chrome / Edge**:
   - Open `chrome://extensions/` (or `edge://extensions/`).
   - Enable **Developer mode** in the top-right corner.
   - Click **Load unpacked** and select the unzipped directory.

---

## 🛠️ Open-Source Bait Scripts

### 1. In-Browser Console & Bookmarklet (`quick_speed.js`)
Quick speedup without extensions (open Console with `F12` and run):
```javascript
document.querySelectorAll('video').forEach(v => v.playbackRate = 2.0);
```

### 2. Local Video Batch Processing CLI (`cli_speed_adjuster.py`)
Batch speed up locally saved video lectures with FFmpeg:
```bash
# Convert single file to 2.0x
python3 cli_speed_adjuster.py -i lecture.mp4 -s 2.0

# Batch convert entire directory to 1.5x
python3 cli_speed_adjuster.py -i ./courses/ -s 1.5 -o ./converted/
```

---

## 🎨 Logo Design

See [`LOGO_DESIGN.md`](LOGO_DESIGN.md) for full branding specifications.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).  
Part of the open-source browser extension ecosystem at [CRX8.com](https://crx8.com).
