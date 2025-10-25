# 部署指南

完整的小程序部署流程说明。

## 📋 准备工作

### 1. 账号准备
- [ ] 注册微信小程序账号（个人或企业）
- [ ] 完成账号认证
- [ ] 记录AppID

### 2. 开发工具
- [ ] 下载并安装[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
- [ ] 安装Node.js (v12+)
- [ ] 安装Git（可选）

### 3. 第三方服务
- [ ] 注册OpenAI账号
- [ ] 创建API密钥
- [ ] 确认API额度充足

## 🔧 配置步骤

### 步骤1：克隆/下载项目

```bash
cd d:\Aictionary-win-x64\aictionary-miniprogram
```

### 步骤2：安装依赖

```bash
npm install
```

如果安装缓慢，可以使用国内镜像：
```bash
npm install --registry=https://registry.npmmirror.com
```

### 步骤3：配置AppID

编辑 `project.config.json`：
```json
{
  "appid": "wx1234567890abcdef"  // 替换为你的AppID
}
```

### 步骤4：开通云开发

1. 用微信开发者工具打开项目
2. 点击顶部工具栏"云开发"按钮
3. 根据提示开通云开发服务
4. 选择环境套餐（开发测试可选免费版）
5. 记录云环境ID（如：cloud1-xxx）

### 步骤5：配置云环境ID

编辑 `src/app.wpy`，找到以下代码并替换：
```javascript
wx.cloud.init({
  env: 'cloud1-xxx',  // 替换为你的云环境ID
  traceUser: true,
})
```

### 步骤6：创建数据库集合

在云开发控制台 > 数据库页面，创建以下集合：

1. **words** - 单词库
   - 权限：所有用户可读，仅创建者可写

2. **user_history** - 用户历史
   - 权限：仅创建者可读写

3. **user_favorites** - 用户收藏
   - 权限：仅创建者可读写

### 步骤7：导入词库数据

#### 方法A：使用Node.js脚本（推荐）

1. 配置环境ID：
```bash
# 编辑 database/import-words.js
# 将 'your-cloud-env-id' 替换为你的环境ID
```

2. 安装云开发SDK：
```bash
npm install wx-server-sdk
```

3. 运行导入脚本：
```bash
cd database
node import-words.js
```

#### 方法B：手动批量导入

1. 在云开发控制台选择 `words` 集合
2. 点击"导入"
3. 选择JSON文件批量导入
4. 分批导入（建议每次1000条）

### 步骤8：部署云函数

1. 右键 `cloudfunctions/login` 目录
2. 选择"上传并部署：云端安装依赖"
3. 等待部署完成

### 步骤9：准备图标资源

参考 `src/assets/README.md` 准备所需图标，或临时注释掉tabBar配置。

### 步骤10：编译项目

```bash
npm run dev
```

在微信开发者工具中点击"编译"。

## 🧪 测试

### 本地测试

1. **搜索功能**
   - 输入单词名称
   - 检查是否返回搜索结果
   - 点击查看详情

2. **详情页**
   - 检查单词信息显示是否完整
   - 测试收藏功能

3. **历史记录**
   - 查看是否记录查询历史
   - 测试清空功能

4. **AI功能**
   - 在"每日"页配置API密钥
   - 在详情页测试AI助手

5. **用户登录**
   - 测试微信授权登录
   - 检查数据同步

### 真机测试

1. 点击工具栏"预览"按钮
2. 用微信扫码
3. 在真机上测试所有功能

## 🚀 发布上线

### 步骤1：代码审查

- [ ] 检查所有功能正常
- [ ] 移除console.log等调试代码
- [ ] 确认没有硬编码的API密钥

### 步骤2：构建生产版本

```bash
npm run build
```

### 步骤3：上传代码

1. 点击工具栏"上传"按钮
2. 填写版本号和项目备注
3. 点击"上传"

### 步骤4：提交审核

1. 登录[微信公众平台](https://mp.weixin.qq.com/)
2. 进入"版本管理"
3. 选择刚上传的版本
4. 填写审核信息：
   - 功能页面：填写各页面路径
   - 测试账号：提供测试账号（如需要）
   - 类目资质：上传相关资质（如需要）
5. 提交审核

### 步骤5：发布

审核通过后，在"版本管理"页面点击"发布"。

## ⚙️ 进阶配置

### 服务器域名配置

在小程序后台配置以下域名：

**request合法域名**：
```
https://api.openai.com
```

**uploadFile合法域名**：
```
https://cloud.weixin.qq.com
```

**downloadFile合法域名**：
```
https://cloud.weixin.qq.com
```

### 云数据库索引优化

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

### 性能优化建议

1. **启用分包加载**
```json
// app.json
{
  "subpackages": [
    {
      "root": "packageA",
      "pages": ["pages/detail"]
    }
  ]
}
```

2. **图片优化**
   - 压缩图片大小
   - 使用WebP格式
   - 启用懒加载

3. **数据缓存**
   - 缓存常用词汇
   - 本地存储历史记录
   - 合理使用wx.setStorage

## 🐛 常见问题

### Q: 云开发初始化失败
**A**: 检查环境ID是否正确，是否已开通云开发服务

### Q: 词库导入超时
**A**: 分批导入，每批100-500条，避免单次导入过多

### Q: API调用失败
**A**: 检查服务器域名配置，确认已将api.openai.com加入白名单

### Q: 真机预览白屏
**A**: 检查是否开启了调试模式，关闭后重试

### Q: 云函数调用失败
**A**: 确认云函数已部署，检查云函数日志

## 📊 监控与维护

### 数据监控

在云开发控制台查看：
- 数据库使用量
- 云函数调用次数
- 云存储容量

### 用户反馈

- 在小程序内添加反馈入口
- 定期查看微信后台用户反馈
- 及时处理用户投诉

### 版本更新

1. 修复bug或添加新功能
2. 更新版本号
3. 重新编译、上传、审核、发布

## 📞 技术支持

- [微信小程序官方文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [云开发文档](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html)
- [WePY文档](https://wepyjs.github.io/wepy-docs/)

---

祝你部署顺利！ 🎉

