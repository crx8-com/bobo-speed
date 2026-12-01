# Chrome Web Store 违规修复说明

## 违规信息
- **参考 ID**: Yellow Argon
- **违规类型**: 产品说明中有过多关键字 (Keyword Stuffing)
- **违规内容**: "包括 B站 (Bilibili)、YouTube、腾讯视频、爱奇艺、优酷、小红书、抖音、TikTok、Twitter/X、各类高校慕课/网课学习系统等。"

## 修复方案

### 问题分析
Chrome Web Store 认为在产品描述中直接列举大量具体平台名称属于"关键字堆砌"（Keyword Stuffing），违反了元数据政策。这种做法会被判定为试图操纵搜索排名。

### 修复原则
将**具体平台名称**改为**功能性、描述性的通用表述**：

#### ❌ 修复前（违规）
```
包括 B站 (Bilibili)、YouTube、腾讯视频、爱奇艺、优酷、小红书、抖音、TikTok、Twitter/X、各类高校慕课/网课学习系统等。
```

#### ✅ 修复后（合规）
```
包括主流视频网站、社交媒体平台、在线教育系统、慕课学习平台等。
```

### 修复范围
已修复所有 10 个语言版本的商店描述文件：

1. ✅ `docs/descriptions/description-zh_CN.txt` (简体中文)
2. ✅ `docs/descriptions/description-zh_TW.txt` (繁体中文)
3. ✅ `docs/descriptions/description-en.txt` (英语)
4. ✅ `docs/descriptions/description-pt_BR.txt` (葡萄牙语-巴西)
5. ✅ `docs/descriptions/description-ko.txt` (韩语)
6. ✅ `docs/descriptions/description-es.txt` (西班牙语)
7. ✅ `docs/descriptions/description-de.txt` (德语)
8. ✅ `docs/descriptions/description-ja.txt` (日语)
9. ✅ `docs/descriptions/description-ru.txt` (俄语)
10. ✅ `docs/descriptions/description-fr.txt` (法语)

### 修复示例对照表

| 语言 | 原文（违规） | 修复后（合规） |
|------|-------------|--------------|
| 中文 | B站、YouTube、腾讯视频、爱奇艺、优酷、小红书、抖音、TikTok | 主流视频网站、社交媒体平台、在线教育系统 |
| 英语 | YouTube, Netflix, Bilibili, TikTok, Twitter/X, Coursera, Udemy | major video streaming platforms, social media sites, online course systems |
| 日语 | YouTube、Netflix、TikTok、X、Bilibili | 主要な動画プラットフォーム、ソーシャルメディア |
| 韩语 | YouTube, Netflix, TikTok, Bilibili, X(Twitter) | 주요 동영상 플랫폼, 소셜 미디어 |

### 验证结果
✅ 已确认所有语言版本中不再包含具体平台品牌名称

## 文档更新记录

### 已更新文档
1. ✅ `/Users/yd-sz-dn0588/Downloads/cloudFlare/doc/APP_SEO_GEO_GUIDE.md`
   - 新增第四节：关键字堆砌违规案例与修复方法
   - 包含真实案例、修复模板、多语言对照表

2. ✅ `/Users/yd-sz-dn0588/Downloads/cloudFlare/doc/STORE_SUBMISSION_GUIDE.md`
   - 在第八节"常见拒审根因排查"表中新增 Keyword Stuffing 条目
   - 新增第九节：波波倍速关键字堆砌违规修复全流程案例

### 新创建文档
1. ✅ `CHROME_STORE_FIX.md` - 本次修复的详细说明
2. ✅ `RESUBMIT_GUIDE.md` - 重新提交指南
3. ✅ `SUBMIT_CHECKLIST.md` - 详细的提交操作清单

## 下一步操作

### 立即执行（必须）

**前往 Chrome Web Store 控制台重新提交：**

1. 访问：https://chrome.google.com/webstore/devconsole
2. 进入"波波倍速"扩展管理页面
3. 更新商品详情中的中文描述（复制 `docs/descriptions/description-zh_CN.txt`）
4. 保存草稿
5. 提交审核，备注中说明：
   ```
   已根据违规参考 ID: Yellow Argon 的反馈，移除产品描述中列举的具体平台品牌名称，
   改用通用类别描述（如"主流视频平台"、"在线教育系统"等），符合元数据政策要求。
   ```

**📋 详细操作步骤请参考：`SUBMIT_CHECKLIST.md`**

### 预期时间线
- **提交日期**: 2026-11-15（今天）
- **预计审核完成**: 1-3 个工作日（2026-11-16 至 2026-11-18）

## 政策参考
根据 Chrome Web Store 计划政策：
> 我们禁止发布含有误导性、格式不正确、非描述性、不相关、过多或不恰当的元数据的扩展程序，包括但不限于扩展程序的名称、图标、说明、开发者名称、屏幕截图和宣传图片。开发者必须提供精心编写的清晰说明。

## 核心要点总结

1. **禁止列举竞品品牌名称** - 不要在商店描述中直接列举具体网站或平台名称
2. **使用通用类别描述** - 改用"视频平台"、"社交媒体"、"在线教育系统"等功能性表述
3. **保持语义自然流畅** - 修复后的描述应通顺易懂，不影响用户理解
4. **全语言版本同步** - 所有本地化语言都需要同步修复

---

**修复日期**: 2026-11-15
**修复执行**: Kiro CLI Agent
**验证状态**: ✅ 已通过本地验证
**提交状态**: ⏳ 待在 Web 控制台提交
