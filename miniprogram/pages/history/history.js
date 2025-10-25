// pages/history/history.js
const { getHistory, clearHistory } = require('../../utils/db.js');
const { formatRelativeTime } = require('../../utils/util.js');

Page({
  data: {
    historyList: []
  },

  onLoad() {
    this.loadHistory();
  },

  onShow() {
    this.loadHistory();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadHistory().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 加载历史记录
  async loadHistory() {
    try {
      wx.showLoading({ title: '加载中...' });
      const app = getApp();
      const history = await getHistory(app.globalData.openid, 100);
      
      // 格式化时间
      const formattedHistory = history.map(item => ({
        ...item,
        timeText: formatRelativeTime(item.queried_at)
      }));
      
      this.setData({ historyList: formattedHistory });
      wx.hideLoading();
    } catch (err) {
      console.error('加载历史失败:', err);
      wx.hideLoading();
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 选择单词
  onSelectWord(e) {
    const word = e.currentTarget.dataset.word;
    wx.navigateTo({
      url: `/pages/detail/detail?word=${word}`
    });
  },

  // 清空所有历史
  async onClearAll() {
    const res = await wx.showModal({
      title: '提示',
      content: '确定清空所有历史记录吗？'
    });

    if (res.confirm) {
      try {
        wx.showLoading({ title: '清空中...' });
        const app = getApp();
        await clearHistory(app.globalData.openid);
        this.setData({ historyList: [] });
        wx.hideLoading();
        wx.showToast({
          title: '已清空',
          icon: 'success'
        });
      } catch (err) {
        console.error('清空失败:', err);
        wx.hideLoading();
        wx.showToast({
          title: '清空失败',
          icon: 'none'
        });
      }
    }
  }
});

