# 性能优化指南

## 📊 性能优化清单

### 1. 代码优化

#### 1.1 减少setData调用
```javascript
// ❌ 不好的做法
this.word = 'hello';
this.definition = 'greeting';
this.pronunciation = 'he-lo';

// ✅ 好的做法
Object.assign(this, {
  word: 'hello',
  definition: 'greeting',
  pronunciation: 'he-lo'
});
```

#### 1.2 使用函数防抖和节流
已在 `utils/util.js` 中实现：
```javascript
import { debounce, throttle } from '@/utils/util';

// 搜索输入使用防抖
onSearchInput: debounce(function(e) {
  // 搜索逻辑
}, 500)
```

#### 1.3 避免频繁的数据库查询
```javascript
// 使用本地缓存
const cachedData = wx.getStorageSync('cache_key');
if (cachedData) {
  return cachedData;
}
// 否则查询数据库
```

### 2. 数据库优化

#### 2.1 创建索引
```javascript
// words 集合
db.collection('words').createIndex({
  keys: { word: 1 },
  unique: true
});

// user_history 集合
db.collection('user_history').createIndex({
  keys: { _openid: 1, queried_at: -1 }
});

// user_favorites 集合
db.collection('user_favorites').createIndex({
  keys: { _openid: 1, word_id: 1 },
  unique: true
});
```

#### 2.2 使用分页加载
```javascript
// 避免一次性加载过多数据
db.collection('words')
  .skip(page * pageSize)
  .limit(pageSize)
  .get();
```

#### 2.3 只查询需要的字段
```javascript
// ❌ 查询所有字段
db.collection('words').where({ word: 'hello' }).get();

// ✅ 只查询需要的字段
db.collection('words')
  .where({ word: 'hello' })
  .field({ word: true, pronunciation: true, concise_definition: true })
  .get();
```

### 3. 图片优化

#### 3.1 压缩图片
- 使用在线工具压缩：[TinyPNG](https://tinypng.com/)
- TabBar图标：81x81px，< 40KB
- 其他图标：适当尺寸，< 50KB

#### 3.2 使用WebP格式
```javascript
// 小程序支持WebP，体积更小
<image src="icon.webp" />
```

#### 3.3 懒加载
```javascript
<image lazy-load="true" src="..." />
```

### 4. 分包加载

#### 4.1 配置分包
编辑 `src/app.wpy`：
```javascript
<config>
{
  "pages": [
    "pages/index",
    "pages/daily"
  ],
  "subpackages": [
    {
      "root": "packageA",
      "name": "detail",
      "pages": [
        "pages/detail"
      ]
    },
    {
      "root": "packageB",
      "name": "user",
      "pages": [
        "pages/history",
        "pages/favorites"
      ]
    }
  ],
  "preloadRule": {
    "pages/index": {
      "network": "all",
      "packages": ["detail"]
    }
  }
}
</config>
```

#### 4.2 分包原则
- 主包：核心功能（搜索、每日）
- 分包A：详情功能
- 分包B：用户功能（历史、收藏）

### 5. 网络优化

#### 5.1 请求合并
```javascript
// ❌ 多次请求
const word1 = await getWordDetail('hello');
const word2 = await getWordDetail('world');

// ✅ 批量请求
const words = await Promise.all([
  getWordDetail('hello'),
  getWordDetail('world')
]);
```

#### 5.2 请求缓存
```javascript
const CACHE_TIME = 5 * 60 * 1000; // 5分钟

async function getWordWithCache(word) {
  const cacheKey = `word_${word}`;
  const cached = wx.getStorageSync(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TIME) {
    return cached.data;
  }
  
  const data = await getWordDetail(word);
  wx.setStorageSync(cacheKey, {
    data: data,
    timestamp: Date.now()
  });
  
  return data;
}
```

### 6. 小程序包体积优化

#### 6.1 移除未使用的代码
```bash
# 检查未使用的依赖
npm prune
```

#### 6.2 代码压缩
已在 `wepy.config.js` 配置：
```javascript
if (process.env.NODE_ENV === 'production') {
  module.exports.plugins.push('@wepy/plugin-uglifyjs');
}
```

#### 6.3 清理日志
生产环境移除所有 `console.log`：
```javascript
// 可以使用构建工具自动移除
// 或手动清理
```

### 7. 渲染优化

#### 7.1 使用wx:if vs wx:show
```javascript
// 频繁切换使用 wx:show
<view wx:show="{{ isShow }}">...</view>

// 不常切换使用 wx:if
<view wx:if="{{ hasData }}">...</view>
```

#### 7.2 列表渲染优化
```javascript
// 使用唯一key
<view wx:for="{{ list }}" wx:key="_id">
  {{ item.name }}
</view>

// 虚拟列表（大数据量）
// 考虑使用第三方组件如 recycle-view
```

### 8. 内存优化

#### 8.1 及时清理定时器
```javascript
onLoad() {
  this.timer = setInterval(() => {}, 1000);
}

onUnload() {
  if (this.timer) {
    clearInterval(this.timer);
  }
}
```

#### 8.2 清理事件监听
```javascript
onLoad() {
  wx.onNetworkStatusChange(this.handleNetworkChange);
}

onUnload() {
  wx.offNetworkStatusChange(this.handleNetworkChange);
}
```

### 9. 启动优化

#### 9.1 按需注入
```json
// project.config.json
{
  "lazyCodeLoading": "requiredComponents"
}
```

#### 9.2 初始渲染缓存
```json
// page.json
{
  "initialRenderingCache": "static"
}
```

### 10. 体验优化

#### 10.1 骨架屏
```javascript
// 显示加载骨架
<view class="skeleton" wx:if="{{ loading }}">
  <view class="skeleton-line"></view>
  <view class="skeleton-line"></view>
</view>
```

#### 10.2 占位图
```javascript
<image 
  src="{{ imageUrl }}" 
  show-menu-by-longpress
  mode="aspectFill"
>
  <view slot="loading" class="placeholder">加载中...</view>
  <view slot="error" class="placeholder">加载失败</view>
</image>
```

## 📈 性能监控

### 1. 使用性能分析工具
微信开发者工具 → 调试器 → Performance

### 2. 关键指标
- 首屏渲染时间：< 1s
- 页面切换时间：< 300ms
- 网络请求时间：< 500ms
- 内存使用：< 100MB

### 3. 真机测试
```javascript
// 记录性能数据
const performance = wx.getPerformance();
const observer = performance.createObserver((entryList) => {
  console.log(entryList.getEntries());
});
observer.observe({ entryTypes: ['render', 'script', 'navigation'] });
```

## 🔍 调试技巧

### 1. vconsole
```javascript
// 在 app.wpy 中引入（开发环境）
if (process.env.NODE_ENV === 'development') {
  const VConsole = require('vconsole');
  new VConsole();
}
```

### 2. 真机调试
- 开发者工具 → 预览 → 真机调试
- 查看真实性能表现

### 3. 体验评分
- 开发者工具 → 审计 → 体验评分
- 根据建议优化

## ✅ 优化检查清单

部署前检查：

- [ ] 移除所有console.log
- [ ] 压缩所有图片资源
- [ ] 创建数据库索引
- [ ] 配置分包加载
- [ ] 启用代码压缩
- [ ] 测试各种网络环境
- [ ] 真机测试主要功能
- [ ] 检查内存泄漏
- [ ] 体验评分 > 80分
- [ ] 启动时间 < 3秒

## 📊 性能基准

目标性能指标：

| 指标 | 目标值 | 说明 |
|------|--------|------|
| 包体积 | < 2MB | 主包 + 分包总和 |
| 首屏时间 | < 1s | 首页完全加载时间 |
| 页面切换 | < 300ms | 页面跳转响应时间 |
| API响应 | < 500ms | 数据库查询时间 |
| 内存占用 | < 100MB | 运行时内存使用 |
| 体验评分 | > 80 | 微信官方评分 |

---

遵循以上优化建议，可以显著提升小程序性能和用户体验！

