// pages/favorites/favorites.js
const { getFavorites, removeFavorite } = require('../../utils/db.js');

Page({
  data: {
    isLogin: false,
    favoritesList: []
  },

  onLoad() {
    this.checkLoginStatus();
  },

  onShow() {
    this.checkLoginStatus();
    if (this.data.isLogin) {
      this.loadFavorites();
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadFavorites().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 检查登录状态
  checkLoginStatus() {
    const app = getApp();
    this.setData({ isLogin: app.globalData.isLogin });
  },

  // 加载收藏列表
  async loadFavorites() {
    try {
      wx.showLoading({ title: '加载中...' });
      const favorites = await getFavorites(100);
      this.setData({ favoritesList: favorites });
      wx.hideLoading();
    } catch (err) {
      console.error('加载收藏失败:', err);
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

  // 取消收藏
  async onRemoveFavorite(e) {
    const wordId = e.currentTarget.dataset.id;
    
    const res = await wx.showModal({
      title: '提示',
      content: '确定取消收藏吗？'
    });

    if (res.confirm) {
      try {
        await removeFavorite(wordId);
        const newList = this.data.favoritesList.filter(item => item.word_id !== wordId);
        this.setData({ favoritesList: newList });
        wx.showToast({
          title: '已取消收藏',
          icon: 'success'
        });
      } catch (err) {
        console.error('取消收藏失败:', err);
        wx.showToast({
          title: '操作失败',
          icon: 'none'
        });
      }
    }
  },

  // 登录
  async onLogin() {
    try {
      // 获取用户信息
      const userProfile = await wx.getUserProfile({
        desc: '用于完善用户资料'
      });

      if (userProfile.userInfo) {
        // 调用云函数获取openid
        const res = await wx.cloud.callFunction({
          name: 'login'
        });

        if (res.result && res.result.openid) {
          const app = getApp();
          app.globalData.userInfo = userProfile.userInfo;
          app.globalData.openid = res.result.openid;
          app.globalData.isLogin = true;
          
          this.setData({ isLogin: true });
          this.loadFavorites();

          wx.showToast({
            title: '登录成功',
            icon: 'success'
          });
        }
      }
    } catch (err) {
      console.error('登录失败:', err);
      if (err.errMsg && err.errMsg.includes('cancel')) {
        wx.showToast({
          title: '已取消登录',
          icon: 'none'
        });
      } else {
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        });
      }
    }
  }
});

