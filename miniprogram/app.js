// app.js
App({
  onLaunch() {
    console.log('Aictionary 启动');
    
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'cloud1-4gmunygh75a690ef', // 请替换为你的云开发环境ID
        traceUser: true,
      });
      console.log('云开发初始化成功');
    }
    
    // 检查本地存储
    this.checkStorage();
  },
  
  onShow() {
    console.log('小程序显示');
  },
  
  onHide() {
    console.log('小程序隐藏');
  },
  
  checkStorage() {
    try {
      const apiKey = wx.getStorageSync('openai_api_key');
      if (apiKey) {
        this.globalData.apiKey = apiKey;
      }
    } catch (e) {
      console.error('读取存储失败', e);
    }
  },
  
  globalData: {
    userInfo: null,
    apiKey: '', // OpenAI API密钥
    isLogin: false,
    openid: ''
  }
});

