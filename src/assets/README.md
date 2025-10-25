# 资源文件说明

本目录存放小程序所需的静态资源文件。

## 所需图标

请在 `icons/` 目录下放置以下图标（建议尺寸：81x81px）：

### TabBar图标（必需）
- `search.png` - 搜索图标（未选中）
- `search-active.png` - 搜索图标（选中）
- `star.png` - 收藏图标（未选中）
- `star-active.png` - 收藏图标（选中）
- `history.png` - 历史图标（未选中）
- `history-active.png` - 历史图标（选中）
- `calendar.png` - 日历图标（未选中）
- `calendar-active.png` - 日历图标（选中）

### 其他图标（可选）
- `logo.png` - 应用Logo（200x200px）
- `empty.png` - 空状态插图（200x200px）
- `login.png` - 登录提示插图（200x200px）

## 图标资源获取

### 方法1：使用iconfont
1. 访问 [iconfont.cn](https://www.iconfont.cn/)
2. 搜索所需图标
3. 下载PNG格式，调整大小

### 方法2：使用微信官方图标库
1. 访问 [WeUI](https://weui.io/)
2. 下载图标素材包

### 方法3：自己设计
使用Figma、Sketch等设计工具创建图标

## 临时方案

如果暂时没有图标，可以：
1. 使用微信小程序的系统图标（icon组件）
2. 使用纯色占位图
3. 在 `app.wpy` 中暂时注释掉 tabBar 配置

## 注意事项

- 图标文件名必须与配置文件中一致
- 建议使用PNG格式，支持透明背景
- TabBar图标建议使用单色或简单双色设计
- 文件大小控制在50KB以内
- 遵循微信小程序设计规范

