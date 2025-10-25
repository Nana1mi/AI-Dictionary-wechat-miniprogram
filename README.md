# AI智能词典 - 微信小程序

<div align="center">
  <h3>🌟 基于AI的智能英语词典小程序 🌟</h3>
  <p>一个功能丰富、界面美观的英语学习工具</p>
</div>

---

## ✨ 项目简介

**Aictionary** 是一款基于微信小程序开发的智能英语词典应用，集成了**25,315个英文单词**的详细释义，并支持AI智能问答功能。

### 核心特性

- 📚 **海量词库**：包含25,315个英文单词，涵盖常用词汇
- 🔍 **实时搜索**：快速精准的单词检索功能
- 🤖 **AI助手**：集成OpenAI GPT-4o-mini，提供智能问答
- ⭐ **收藏功能**：收藏喜欢的单词，便于复习
- 📝 **历史记录**：自动记录查询历史
- 📅 **每日一词**：每天推荐一个新单词
- 🎨 **精美UI**：现代化的渐变色设计
- ☁️ **云开发**：基于微信云开发，无需自建服务器

---

## 🎯 功能展示

### 1. 单词搜索
- 实时搜索建议
- 详细释义（中英文对照）
- 词性标注
- 例句展示

### 2. AI智能问答
- 自然语言提问
- 词汇学习建议
- 语法解释
- 使用场景说明

### 3. 个人中心
- 收藏夹管理
- 历史记录查看
- 学习统计

### 4. 每日一词
- 每日推荐
- 单词卡片
- 学习打卡

---

## 🛠️ 技术栈

### 前端
- **框架**：微信小程序原生开发
- **语言**：JavaScript (ES6+)
- **样式**：WXSS（支持渐变、动画）
- **布局**：Flexbox

### 后端
- **云开发**：腾讯云微信云开发
- **数据库**：云数据库（NoSQL）
- **云函数**：Node.js
- **云存储**：静态资源托管

### AI集成
- **API**：OpenAI GPT-4o-mini
- **调用方式**：云函数封装

---

## 📦 项目结构

```
aictionary-miniprogram/
├── miniprogram/                 # 小程序主目录
│   ├── pages/                   # 页面
│   │   ├── index/              # 搜索页
│   │   ├── detail/             # 详情页
│   │   ├── history/            # 历史页
│   │   ├── favorites/          # 收藏页
│   │   ├── daily/              # 每日一词
│   │   └── test/               # 测试页（数据导入）
│   ├── utils/                  # 工具函数
│   │   ├── db.js              # 数据库操作
│   │   ├── api.js             # API封装
│   │   └── util.js            # 通用工具
│   ├── assets/                 # 静态资源
│   │   └── icons/             # 图标
│   ├── app.js                  # 应用入口
│   ├── app.json                # 全局配置
│   └── app.wxss                # 全局样式
├── cloudfunctions/             # 云函数
│   ├── login/                  # 登录
│   └── importWords/            # 批量导入单词
├── database/                   # 数据库脚本
│   ├── prepare-test-data.js    # 生成测试数据
│   ├── prepare-full-data.js    # 生成完整数据
│   ├── generate-all-batches-single-file.js  # 生成批次数据
│   └── README.md               # 数据库文档
├── 完整运行与部署指南.md        # 部署指南
├── 快速导入全部单词指南.md      # 数据导入指南
└── README.md                   # 项目说明
```

---

## 🚀 快速开始

### 前置要求

- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
- 微信小程序账号（已开通云开发）
- Node.js 14.x 或更高版本（用于数据导入脚本）

### 安装步骤

#### 1. 克隆项目

```bash
git clone https://github.com/Nana1mi/AI-Dictionary-wechat-miniprogram.git
cd AI-Dictionary-wechat-miniprogram
```

#### 2. 在微信开发者工具中打开项目

1. 打开微信开发者工具
2. 导入项目
3. 选择 `aictionary-miniprogram` 目录
4. 填写你的 AppID

#### 3. 配置云开发

1. 在微信开发者工具中点击"云开发"
2. 创建云开发环境
3. 复制环境ID
4. 修改 `miniprogram/app.js`：

```javascript
wx.cloud.init({
  env: 'your-cloud-env-id', // 替换为你的云环境ID
  traceUser: true,
});
```

#### 4. 部署云函数

1. 在云开发控制台，找到"云函数"
2. 右键 `cloudfunctions/login` → 上传并部署
3. 右键 `cloudfunctions/importWords` → 上传并部署

#### 5. 导入词库数据

有两种方法：

**方法A：小程序页面导入（推荐）**

1. 编译项目
2. 打开测试页面 `pages/test/test`
3. 点击"导入测试数据（100个单词）"测试
4. 测试成功后，点击"导入全部单词（25,315个）"
5. 等待1-2小时自动完成

**方法B：云开发控制台导入**

```bash
# 生成数据文件
cd database
node prepare-full-data.js

# 在云开发控制台：
# 数据库 → words 集合 → 导入 → 选择 all-words.json
```

详细步骤参见：[快速导入全部单词指南.md](./快速导入全部单词指南.md)

#### 6. 创建数据库集合

在云开发控制台创建以下集合：

- `words` - 单词库
- `user_history` - 用户历史记录
- `user_favorites` - 用户收藏

#### 7. 配置OpenAI API（可选）

如需使用AI问答功能，在云函数中配置OpenAI API Key。

---

## 📖 使用文档

详细文档请查看：

- [完整运行与部署指南](./完整运行与部署指南.md) - 完整的部署流程
- [快速导入全部单词指南](./快速导入全部单词指南.md) - 数据导入详细步骤
- [数据导入完整指南](./数据导入完整指南.md) - 多种导入方法对比
- [小程序页面导入方式指南](./小程序页面导入方式指南.md) - 页面导入详细教程
- [数据库说明](./database/README.md) - 数据库结构和脚本说明

---

## 💡 核心功能说明

### 单词数据结构

```json
{
  "word": "abandon",
  "pronunciation": "əˈbændən",
  "concise_definition": "v. 抛弃, 遗弃, 放弃, 中止",
  "forms": {
    "past": "abandoned",
    "present_participle": "abandoning"
  },
  "definitions": [
    {
      "pos": "verb",
      "explanation_en": "To give up completely; to desert or leave behind",
      "explanation_cn": "完全放弃；遗弃或抛在后面",
      "example_en": "They had to abandon their home due to the flood.",
      "example_cn": "由于洪水，他们不得不放弃他们的家。"
    }
  ]
}
```

### 搜索功能

- 支持模糊搜索
- 实时搜索建议
- 结果高亮显示

### 数据同步

- 基于 `_openid` 自动关联用户
- 收藏和历史记录云端同步
- 支持多设备访问

---

## 🎨 界面预览

### 主要页面

- **搜索页**：渐变色背景，简洁搜索框
- **详情页**：单词卡片式展示，详细释义
- **收藏页**：网格布局，单词卡片
- **历史页**：时间轴展示，最近查询
- **每日一词**：精美卡片，每日推荐

### 设计特点

- 🎨 现代化渐变色设计
- 📱 响应式布局
- ✨ 流畅动画效果
- 🌈 友好的用户体验

---

## 🔧 开发说明

### 本地开发

```bash
# 安装依赖（如果需要）
npm install

# 在微信开发者工具中打开项目并编译
```

### 数据库索引优化

为提升查询性能，建议创建索引：

```javascript
// words 集合
db.collection('words').createIndex({
  keys: { word: 1 },
  unique: true
})

// user_history 集合
db.collection('user_history').createIndex({
  keys: { _openid: 1, queried_at: -1 }
})

// user_favorites 集合
db.collection('user_favorites').createIndex({
  keys: { _openid: 1, word_id: 1 },
  unique: true
})
```

---

## 📊 项目统计

- **代码行数**：约5,000行
- **单词数量**：25,315个
- **页面数量**：6个主要页面
- **云函数**：2个
- **开发时间**：持续更新中

---

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

---

## 📄 开源协议

本项目采用 [MIT License](LICENSE) 开源协议。

---

## 👨‍💻 作者

- **GitHub**: [@Nana1mi](https://github.com/Nana1mi)
- **项目链接**: [AI-Dictionary-wechat-miniprogram](https://github.com/Nana1mi/AI-Dictionary-wechat-miniprogram)

---

## 🙏 致谢

- 感谢微信小程序团队提供的云开发平台
- 感谢OpenAI提供的AI能力支持
- 感谢所有贡献者的支持

---

## 📮 联系方式

如有问题或建议，欢迎：

- 提交 [Issue](https://github.com/Nana1mi/AI-Dictionary-wechat-miniprogram/issues)
- 发起 [Discussion](https://github.com/Nana1mi/AI-Dictionary-wechat-miniprogram/discussions)

---

<div align="center">
  <p>⭐ 如果这个项目对你有帮助，请给个 Star 支持一下！⭐</p>
  <p>Made with ❤️ by Nana1mi</p>
</div>
