# 波波倍速 (BoBo Speed) - GitHub SEO 霸词与 Topics 截流配置清单

> **策略目标**：依托 GitHub 96+ 的超高域名权重（DA），全面拦截百度/Google/必应搜索中关于“视频倍速”、“HTML5 视频加速代码”、“网课刷课调速”、“Chrome 视频加速器”等关键词的极客与普通用户流量。

---

## 1. GitHub 仓库基础配置 (About & Settings)

在 GitHub 仓库主页右上角点击 **⚙️ 齿轮图标 (About settings)** 进行配置：

### Description (简介):
```text
⚡ 极速全网页视频倍速播放器与加速器 (Manifest V3) | HTML5 Video Speed Controller with Live Badge & Hotkeys. 支持 B站、YouTube、网课慕课等全网视频 0.1x~16x 无级调速与快捷键盲操
```

### Website:
```text
https://crx8.com
```

---

## 2. GitHub 20 个高权重 Topics 标签（已打满上限）

复制以下 20 个精准标签到仓库的 **Topics** 输入框中（按回车逐个添加）：

1. `video-speed-controller`
2. `playback-speed`
3. `html5-video`
4. `speed-controller`
5. `chrome-extension`
6. `edge-extension`
7. `bilibili`
8. `youtube`
9. `online-course`
10. `mooc`
11. `playbackrate`
12. `video-accelerator`
13. `speedup-video`
14. `study-tool`
15. `tampermonkey`
16. `userscript`
17. `bookmarklet`
18. `video-player`
19. `crx`
20. `productivity`

---

## 3. SEO 截流转化漏斗结构（已在代码中落地）

```
[Google / 百度 / GitHub 搜索: 网页视频倍速代码 / 网课调速 / video speed controller]
                                  │
                                  ▼
                     [GitHub 仓库 Landing Page]
                                  │
      ┌───────────────────────────┴───────────────────────────┐
      ▼                                                       ▼
【开源诱饵 A: quick_speed.js】                         【开源诱饵 B: cli_speed_adjuster.py】
  - 复制即用 / F12 Console 脚本                          - 本地视频批量压制 Python CLI
  - Bookmarklet 书签脚本                                 - 适合离线视频处理
      │                                                       │
      └───────────────────────────┬───────────────────────────┘
                                  ▼
               【制造门槛反衬（心理锚定：繁琐 / 易失效）】
      "遇到跨域 iframe 报错？每次刷新失效？还要配 Python & FFmpeg？"
                                  │
                                  ▼
               【转化出口：官方扩展一键安装 / 离线包】
        👉 Chrome Web Store / Edge Add-ons / Release 离线包
```

---

## 4. GitHub Release 离线发布模板说明

在 GitHub 每次发布 Release 时，上传 `release/bobo-speed-v{version}.zip`，并在 Release 说明中附带国内离线安装指南，专吃国内无法正常访问 Chrome Web Store 的自媒体从业者、备考学生群体流量。
