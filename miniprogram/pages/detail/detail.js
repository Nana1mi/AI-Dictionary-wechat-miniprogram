// pages/detail/detail.js
const { getWordDetail, addFavorite, removeFavorite, checkFavorite } = require('../../utils/db.js');
const { askAI, getApiKey } = require('../../utils/api.js');

Page({
  data: {
    word: '',
    wordDetail: null,
    loading: true,
    isFavorite: false,
    formsArray: [],
    showAIDialog: false,
    aiQuestion: '',
    aiAnswer: '',
    aiLoading: false
  },

  onLoad(options) {
    if (options.word) {
      this.setData({ word: options.word });
      this.loadWordDetail();
    }
  },

  onShow() {
    if (this.data.word) {
      this.checkFavoriteStatus();
    }
  },

  // 加载单词详情
  async loadWordDetail() {
    try {
      wx.showLoading({ title: '加载中...' });
      const detail = await getWordDetail(this.data.word);
      
      if (detail) {
        this.setData({ wordDetail: detail });
        this.parseWordForms(detail.forms);
        await this.checkFavoriteStatus();
      }
      
      this.setData({ loading: false });
      wx.hideLoading();
    } catch (err) {
      console.error('加载详情失败:', err);
      this.setData({ loading: false });
      wx.hideLoading();
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 解析词形变化
  parseWordForms(forms) {
    if (!forms) return;
    
    const labels = {
      'plural': '复数',
      'third_person_singular': '第三人称单数',
      'past_tense': '过去式',
      'past_participle': '过去分词',
      'present_participle': '现在分词',
      'comparative': '比较级',
      'superlative': '最高级'
    };

    const arr = [];
    for (const key in forms) {
      if (forms[key]) {
        arr.push({
          key: key,
          label: labels[key] || key,
          value: forms[key]
        });
      }
    }
    this.setData({ formsArray: arr });
  },

  // 检查收藏状态
  async checkFavoriteStatus() {
    if (!this.data.wordDetail) return;
    
    try {
      const isFav = await checkFavorite(this.data.wordDetail._id);
      this.setData({ isFavorite: isFav });
    } catch (err) {
      console.error('检查收藏状态失败:', err);
    }
  },

  // 切换收藏
  async onToggleFavorite() {
    if (!this.data.wordDetail) return;

    try {
      if (this.data.isFavorite) {
        await removeFavorite(this.data.wordDetail._id);
        this.setData({ isFavorite: false });
        wx.showToast({
          title: '已取消收藏',
          icon: 'success'
        });
      } else {
        await addFavorite(this.data.wordDetail._id, this.data.wordDetail.word);
        this.setData({ isFavorite: true });
        wx.showToast({
          title: '已收藏',
          icon: 'success'
        });
      }
    } catch (err) {
      console.error('操作失败:', err);
      wx.showToast({
        title: '操作失败',
        icon: 'none'
      });
    }
  },

  // 打开AI对话
  onAskAI() {
    const apiKey = getApiKey();
    if (!apiKey) {
      wx.showModal({
        title: '提示',
        content: '请先在"每日"页面配置OpenAI API密钥',
        showCancel: false
      });
      return;
    }
    
    this.setData({
      showAIDialog: true,
      aiQuestion: '',
      aiAnswer: ''
    });
  },

  // 关闭AI对话
  onCloseAI() {
    this.setData({ showAIDialog: false });
  },

  // 阻止冒泡
  stopPropagation() {},

  // AI输入
  onAIInput(e) {
    this.setData({ aiQuestion: e.detail.value });
  },

  // 提交AI问题
  async onSubmitAI() {
    if (!this.data.aiQuestion.trim()) return;

    const apiKey = getApiKey();
    if (!apiKey) {
      wx.showToast({
        title: '请先设置API密钥',
        icon: 'none'
      });
      return;
    }

    try {
      this.setData({
        aiLoading: true,
        aiAnswer: ''
      });

      // 构建上下文
      const context = `单词: ${this.data.wordDetail.word}\n释义: ${this.data.wordDetail.concise_definition}`;
      
      const result = await askAI(this.data.aiQuestion, apiKey, context);
      this.setData({
        aiAnswer: result.answer,
        aiLoading: false
      });
    } catch (err) {
      console.error('AI查询失败:', err);
      this.setData({ aiLoading: false });
      wx.showToast({
        title: 'AI查询失败',
        icon: 'none'
      });
    }
  }
});

