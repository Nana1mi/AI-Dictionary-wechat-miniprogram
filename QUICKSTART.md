# 快速开始指南 ⚡

5分钟快速启动Aictionary小程序！

## 🎯 最小化启动步骤

### 1️⃣ 安装依赖（1分钟）

```bash
cd d:\Aictionary-win-x64\aictionary-miniprogram
npm install
```

### 2️⃣ 配置AppID（30秒）

编辑 `project.config.json`：
```json
{
  "appid": "你的小程序AppID"
}
```

### 3️⃣ 配置云环境（1分钟）

1. 用微信开发者工具打开项目
2. 点击"云开发"，开通服务
3. 复制环境ID

编辑 `src/app.wpy`：
```javascript
wx.cloud.init({
  env: '你的云环境ID',
  traceUser: true,
})
```

### 4️⃣ 创建数据库集合（30秒）

在云开发控制台创建3个集合：
- `words`
- `user_history`
- `user_favorites`

### 5️⃣ 部署云函数（30秒）

右键 `cloudfunctions/login` → "上传并部署：云端安装依赖"

### 6️⃣ 编译运行（30秒）

```bash
npm run dev
```

点击微信开发者工具的"编译"按钮。

## ✅ 完成！

现在你可以开始使用小程序了！

## ⚠️ 注意事项

### 图标资源
小程序使用了TabBar，需要准备图标。临时解决方案：

**方案1**: 注释掉 `src/app.wpy` 中的 tabBar 配置

**方案2**: 在 `src/assets/icons/` 放入占位图标

**方案3**: 下载示例图标（推荐）
```bash
# 从iconfont或其他图标库下载以下图标：
# search.png, search-active.png
# star.png, star-active.png  
# history.png, history-active.png
# calendar.png, calendar-active.png
```

### 词库导入
初次运行可以不导入词库，先测试功能。需要词库时：

```bash
cd database
node import-words.js
```

### OpenAI API
AI功能需要配置API密钥，在小程序"每日"页面设置。

## 🔍 测试功能

1. **搜索**: 输入任意单词（如果已导入词库）
2. **详情**: 查看单词信息
3. **收藏**: 点击星标收藏
4. **历史**: 查看查询记录
5. **每日**: 查看每日推荐

## 📚 下一步

- 📖 查看完整 [README.md](./README.md)
- 🚀 查看详细 [DEPLOYMENT.md](./DEPLOYMENT.md)
- 📊 查看数据库说明 [database/README.md](./database/README.md)

## 🆘 遇到问题？

### 常见错误

**错误**: "云开发初始化失败"
```
解决: 检查环境ID是否正确
```

**错误**: "编译失败"
```
解决: 删除 node_modules，重新 npm install
```

**错误**: "云函数调用失败"
```
解决: 确认云函数已部署成功
```

**错误**: "图标加载失败"
```
解决: 临时注释掉tabBar配置或添加图标文件
```

## 💡 开发技巧

### 热重载
```bash
npm run dev
```
开启后，修改代码自动编译

### 调试
- 使用 `console.log()` 输出日志
- 在开发者工具查看Console
- 使用Network查看网络请求

### 真机预览
点击"预览"，用微信扫码在手机上测试

---

开始你的词典小程序之旅吧！ 🎉

