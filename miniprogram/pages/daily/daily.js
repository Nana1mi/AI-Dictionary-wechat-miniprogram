// pages/daily/daily.js
const { getRandomWord, getHistory, getFavorites } = require('../../utils/db.js');
const { setApiKey, getApiKey, testApiKey } = require('../../utils/api.js');
const { formatTime } = require('../../utils/util.js');

Page({
  data: {
    todayDate: '',
    dailyWord: null,
    stats: {
      totalDays: 0,
      totalWords: 0,
      favorites: 0,
      streak: 0
    },
    checkinDays: [],
    hasCheckedToday: false,
    apiKey: ''
  },

  onLoad() {
    this.setData({ todayDate: formatTime(new Date(), 'YYYY年MM月DD日') });
    this.loadDailyWord();
    this.loadStats();
    this.loadCheckinData();
    this.setData({ apiKey: getApiKey() });
  },

  onShow() {
    this.loadStats();
  },

  // 加载每日一词
  async loadDailyWord() {
    try {
      const today = formatTime(new Date(), 'YYYY-MM-DD');
      const cachedWord = wx.getStorageSync('daily_word_' + today);
      
      if (cachedWord) {
        this.setData({ dailyWord: cachedWord });
      } else {
        const word = await getRandomWord();
        if (word) {
          this.setData({ dailyWord: word });
          wx.setStorageSync('daily_word_' + today, word);
        }
      }
    } catch (err) {
      console.error('加载每日一词失败:', err);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 刷新每日一词
  async onRefresh() {
    try {
      wx.showLoading({ title: '加载中...' });
      const word = await getRandomWord();
      if (word) {
        this.setData({ dailyWord: word });
        const today = formatTime(new Date(), 'YYYY-MM-DD');
        wx.setStorageSync('daily_word_' + today, word);
      }
      wx.hideLoading();
    } catch (err) {
      console.error('刷新失败:', err);
      wx.hideLoading();
      wx.showToast({
        title: '刷新失败',
        icon: 'none'
      });
    }
  },

  // 查看详情
  onViewDetail() {
    if (this.data.dailyWord) {
      wx.navigateTo({
        url: `/pages/detail/detail?word=${this.data.dailyWord.word}`
      });
    }
  },

  // 加载统计数据
  async loadStats() {
    try {
      const app = getApp();
      const history = await getHistory(app.globalData.openid, 1000);
      const favorites = await getFavorites(1000);
      const studyDays = this.calculateStudyDays(history);
      const streak = this.calculateStreak(history);
      
      this.setData({
        stats: {
          totalDays: studyDays,
          totalWords: history.length,
          favorites: favorites.length,
          streak: streak
        }
      });
    } catch (err) {
      console.error('加载统计失败:', err);
    }
  },

  // 计算学习天数
  calculateStudyDays(history) {
    if (!history || history.length === 0) return 0;
    const days = new Set();
    history.forEach(item => {
      const date = formatTime(new Date(item.queried_at), 'YYYY-MM-DD');
      days.add(date);
    });
    return days.size;
  },

  // 计算连续天数
  calculateStreak(history) {
    if (!history || history.length === 0) return 0;
    const days = new Set();
    history.forEach(item => {
      const date = formatTime(new Date(item.queried_at), 'YYYY-MM-DD');
      days.add(date);
    });
    
    const sortedDays = Array.from(days).sort().reverse();
    let streak = 0;
    for (let i = 0; i < sortedDays.length; i++) {
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - i);
      const expected = formatTime(expectedDate, 'YYYY-MM-DD');
      if (sortedDays[i] === expected) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  },

  // 加载打卡数据
  loadCheckinData() {
    const checkins = wx.getStorageSync('checkin_records') || [];
    const today = formatTime(new Date(), 'YYYY-MM-DD');
    this.setData({ hasCheckedToday: checkins.includes(today) });
    
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = formatTime(date, 'YYYY-MM-DD');
      days.push({
        day: date.getDate(),
        checked: checkins.includes(dateStr)
      });
    }
    this.setData({ checkinDays: days });
  },

  // 打卡
  onCheckin() {
    if (this.data.hasCheckedToday) {
      wx.showToast({
        title: '今日已打卡',
        icon: 'none'
      });
      return;
    }
    
    const checkins = wx.getStorageSync('checkin_records') || [];
    const today = formatTime(new Date(), 'YYYY-MM-DD');
    checkins.push(today);
    wx.setStorageSync('checkin_records', checkins);
    
    this.setData({ hasCheckedToday: true });
    this.loadCheckinData();
    
    wx.showToast({
      title: '打卡成功！',
      icon: 'success'
    });
  },

  // API密钥输入
  onApiKeyInput(e) {
    this.setData({ apiKey: e.detail.value });
  },

  // 保存API密钥
  async onSaveApiKey() {
    const key = this.data.apiKey.trim();
    
    if (!key) {
      wx.showToast({
        title: '请输入API密钥',
        icon: 'none'
      });
      return;
    }
    
    try {
      wx.showLoading({ title: '验证中...' });
      const isValid = await testApiKey(key);
      
      if (isValid) {
        setApiKey(key);
        const app = getApp();
        app.globalData.apiKey = key;
        
        wx.hideLoading();
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        });
      } else {
        wx.hideLoading();
        wx.showToast({
          title: 'API密钥无效',
          icon: 'none'
        });
      }
    } catch (err) {
      console.error('保存失败:', err);
      wx.hideLoading();
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      });
    }
  }
});

