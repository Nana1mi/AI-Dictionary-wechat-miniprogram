// pages/index/index.js
const { searchWord, getHistory, addHistory, clearHistory } = require('../../utils/db.js');
const { debounce } = require('../../utils/util.js');

Page({
  data: {
    searchKeyword: '',
    suggestions: [],
    recentWords: [],
    searched: false
  },

  onLoad() {
    this.loadRecentWords();
  },

  onShow() {
    this.loadRecentWords();
  },

  // 搜索输入 - 使用防抖
  onSearchInput: debounce(async function(e) {
    const keyword = e.detail.value.trim();
    this.setData({ searchKeyword: keyword });

    if (keyword.length === 0) {
      this.setData({
        suggestions: [],
        searched: false
      });
      return;
    }

    if (keyword.length < 2) {
      return;
    }

    // 执行搜索
    try {
      wx.showLoading({ title: '搜索中...' });
      const results = await searchWord(keyword, 20);
      this.setData({
        suggestions: results,
        searched: true
      });
      wx.hideLoading();
    } catch (err) {
      console.error('搜索失败:', err);
      wx.hideLoading();
      wx.showToast({
        title: '搜索失败',
        icon: 'none'
      });
    }
  }, 500),

  // 搜索确认
  async onSearch(e) {
    const keyword = e.detail.value.trim().toLowerCase();
    if (keyword) {
      this.onSelectWord({ currentTarget: { dataset: { word: keyword } } });
    }
  },

  // 选择单词
  async onSelectWord(e) {
    const word = e.currentTarget.dataset.word;
    
    // 添加到历史记录
    const app = getApp();
    await addHistory(word, app.globalData.openid);

    // 跳转到详情页
    wx.navigateTo({
      url: `/pages/detail/detail?word=${word}`
    });
  },

  // 清空搜索框
  onClear() {
    this.setData({
      searchKeyword: '',
      suggestions: [],
      searched: false
    });
  },

  // 加载最近搜索
  async loadRecentWords() {
    try {
      const app = getApp();
      const history = await getHistory(app.globalData.openid, 10);
      this.setData({ recentWords: history });
    } catch (err) {
      console.error('加载历史失败:', err);
    }
  },

  // 清空历史
  async onClearHistory() {
    const res = await wx.showModal({
      title: '提示',
      content: '确定清空搜索历史吗？'
    });

    if (res.confirm) {
      try {
        const app = getApp();
        await clearHistory(app.globalData.openid);
        this.setData({ recentWords: [] });
        wx.showToast({
          title: '已清空',
          icon: 'success'
        });
      } catch (err) {
        wx.showToast({
          title: '清空失败',
          icon: 'none'
        });
      }
    }
  }
});

