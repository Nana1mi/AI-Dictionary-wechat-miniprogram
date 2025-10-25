# Aictionary 微信小程序

基于WePY 2.x框架开发的AI智能词典小程序，集成OpenAI API，提供专业的英文单词查询和学习功能。

## ✨ 功能特性

- 🔍 **智能搜索** - 支持模糊匹配，快速找到目标单词
- 📖 **详细释义** - 提供发音、词形变化、多义项、例句和近义词对比
- 🤖 **AI助手** - 集成OpenAI API，智能问答单词相关问题
- ⭐ **收藏功能** - 收藏喜欢的单词，方便随时复习
- 📝 **查询历史** - 自动记录查询历史，支持快速回顾
- 📅 **每日一词** - 每天推荐新单词，持续学习
- 📊 **学习统计** - 记录学习天数、查询数量和打卡记录
- ☁️ **云端同步** - 微信登录后，数据云端存储，多设备同步

## 🏗️ 技术栈

- **框架**: 原生微信小程序（无需任何框架）⚡
- **样式**: WXSS
- **数据库**: 微信云开发数据库
- **AI**: OpenAI API (GPT-4o-mini)
- **用户系统**: 微信授权登录

> ✨ **重要提示**：本项目已从WePY转换为原生小程序开发，**无需npm依赖，无需编译**，打开即用！

## 📦 项目结构

```
aictionary-miniprogram/
├── miniprogram/                  # 小程序代码
│   ├── pages/                    # 页面
│   │   ├── index/               # 搜索页 (.js/.wxml/.wxss/.json)
│   │   ├── detail/              # 单词详情页
│   │   ├── history/             # 查询历史页
│   │   ├── favorites/           # 收藏夹页
│   │   └── daily/               # 每日一词页
│   ├── utils/                   # 工具函数
│   │   ├── api.js              # OpenAI API封装
│   │   ├── db.js               # 数据库操作
│   │   └── util.js             # 通用工具
│   ├── app.js                   # 应用逻辑
│   ├── app.json                 # 全局配置
│   ├── app.wxss                 # 全局样式
│   └── assets/                  # 静态资源
├── cloudfunctions/              # 云函数
│   └── login/                   # 登录云函数
├── database/                    # 数据库脚本
│   ├── import-words.js         # 词库导入脚本
│   └── README.md               # 数据库说明
├── package.json                 # 项目信息（无依赖）
└── project.config.json          # 小程序配置
```

## 🚀 快速开始

### 1. 环境准备

- Node.js 12.x 或更高版本
- 微信开发者工具
- 微信小程序账号
- 微信云开发环境

### 2. ~~安装依赖~~（不需要！）⚡

**原生小程序无需安装任何依赖！**

跳过此步骤，直接进入下一步。

### 3. 配置云开发环境

1. 在微信开发者工具中打开项目
2. 点击"云开发"按钮，开通云开发服务
3. 记录云开发环境ID

4. 修改 `miniprogram/app.js` 中的云开发环境ID：

```javascript
wx.cloud.init({
  env: 'your-cloud-env-id', // 替换为你的环境ID
  traceUser: true,
});
```

### 4. 配置小程序AppID

修改 `project.config.json` 中的 `appid`：

```json
{
  "appid": "your-appid-here"
}
```

### 5. 导入词库数据

参考 `database/README.md` 中的说明导入词库。

**快速导入**:
```bash
cd database
node import-words.js
```

### 6. 部署云函数

1. 在微信开发者工具中，右键 `cloudfunctions/login` 文件夹
2. 选择"上传并部署：云端安装依赖"

### 7. 直接运行（无需编译）⚡

**原生小程序无需编译！**

在微信开发者工具中点击"编译"即可直接运行。

## 🔑 OpenAI API 配置

1. 在小程序"每日"页面底部找到"AI设置"
2. 输入你的OpenAI API密钥
3. 点击"保存设置"
4. 系统会自动验证密钥有效性

**获取API密钥**:
- 访问 [OpenAI官网](https://platform.openai.com/api-keys)
- 注册并创建API密钥

## 📊 数据库设计

### words 集合（单词库）
```javascript
{
  "_id": "auto",
  "word": "activate",
  "pronunciation": "ak·tiv·eyt",
  "concise_definition": "v. 激活, 启动, 使生效",
  "forms": { /* 词形变化 */ },
  "definitions": [ /* 详细释义 */ ],
  "comparison": [ /* 近义词对比 */ ]
}
```

### user_history 集合（查询历史）
```javascript
{
  "_id": "auto",
  "_openid": "用户openid",
  "word": "activate",
  "queried_at": "2025-10-25T10:00:00Z"
}
```

### user_favorites 集合（收藏）
```javascript
{
  "_id": "auto",
  "_openid": "用户openid",
  "word_id": "单词ID",
  "word": "activate",
  "created_at": "2025-10-25T10:00:00Z"
}
```

## 🎨 界面预览

- **搜索页**: 支持实时搜索建议，显示最近查询
- **详情页**: 完整的单词信息展示，包含AI助手功能
- **历史页**: 查询历史列表，支持快速跳转
- **收藏页**: 收藏的单词列表，方便复习
- **每日页**: 每日推荐单词，学习统计和打卡功能

## 📝 开发指南

### 添加新页面

1. 在 `src/pages/` 下创建 `.wpy` 文件
2. 在 `src/app.wpy` 的 `<config>` 中添加页面路径

### 修改样式

所有页面样式使用Less预处理器，支持变量、嵌套等特性。

### 调用API

使用 `src/utils/api.js` 和 `src/utils/db.js` 中封装的方法。

## 🐛 常见问题

### Q: 云开发初始化失败？
A: 检查是否开通云开发服务，以及环境ID是否配置正确。

### Q: 词库导入失败？
A: 确认词库文件路径正确，检查云数据库权限设置。

### Q: OpenAI API调用失败？
A: 检查API密钥是否有效，网络是否畅通，是否有足够的配额。

### Q: 小程序编译报错？
A: 尝试清除缓存：`npm run clean && npm install && npm run dev`

## 📄 开源协议

MIT License

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📮 联系方式

如有问题或建议，请通过以下方式联系：
- 提交Issue
- 发送邮件

## 🙏 致谢

- 感谢 [WePY](https://wepyjs.github.io/wepy-docs/) 提供优秀的小程序框架
- 感谢 OpenAI 提供强大的AI能力
- 感谢原版 Aictionary 桌面应用提供的词库数据

---

**注意**: 本项目仅供学习交流使用，请遵守相关法律法规和服务条款。

