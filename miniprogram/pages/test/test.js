// pages/test/test.js - 词库导入测试页面
Page({
  data: {
    importing: false,
    progress: '',
    result: ''
  },

  onLoad() {
    console.log('测试页面已加载');
    console.log('请先部署 importWords 云函数！');
  },

  // 导入100个测试单词
  async importTestWords() {
    this.setData({ 
      importing: true,
      progress: '正在读取测试数据...',
      result: ''
    });

    try {
      // 测试数据（100个单词）
      const testWords = require('../../test-100-words.js');
      
      this.setData({ 
        progress: `找到 ${testWords.length} 个单词，开始导入...` 
      });

      // 分批导入（每批20个）
      const BATCH_SIZE = 20;
      let totalSuccess = 0;
      let totalFail = 0;

      for (let i = 0; i < testWords.length; i += BATCH_SIZE) {
        const batch = testWords.slice(i, i + BATCH_SIZE);
        const batchNum = Math.floor(i / BATCH_SIZE) + 1;
        const totalBatches = Math.ceil(testWords.length / BATCH_SIZE);

        this.setData({ 
          progress: `正在导入第 ${batchNum}/${totalBatches} 批 (${batch.length}个单词)...` 
        });

        try {
          const res = await wx.cloud.callFunction({
            name: 'importWords',
            data: { words: batch }
          });

          if (res.result && res.result.success) {
            totalSuccess += res.result.successCount;
            totalFail += res.result.failCount;
            console.log(`✓ 批次 ${batchNum}: ${res.result.message}`);
          } else {
            console.error(`✗ 批次 ${batchNum} 失败`);
          }
        } catch (err) {
          console.error(`✗ 批次 ${batchNum} 失败:`, err);
          totalFail += batch.length;
        }

        // 延迟2秒
        if (i + BATCH_SIZE < testWords.length) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }

      this.setData({
        importing: false,
        progress: '导入完成！',
        result: `成功: ${totalSuccess} 个\n失败: ${totalFail} 个`
      });

      wx.showToast({
        title: '导入完成',
        icon: 'success'
      });

    } catch (err) {
      console.error('导入失败:', err);
      this.setData({
        importing: false,
        progress: '导入失败',
        result: err.message || '未知错误'
      });

      wx.showToast({
        title: '导入失败',
        icon: 'none'
      });
    }
  },

  // 导入全部单词（分批自动导入）
  async importAllWords() {
    const that = this;
    
    wx.showModal({
      title: '确认导入',
      content: '将导入全部25,315个单词（507批次）\n每批50个单词，避免超时\n预计耗时：1-2小时\n导入过程中请勿关闭页面',
      success: async (res) => {
        if (!res.confirm) return;
        
        that.setData({ 
          importing: true,
          progress: '正在读取批次信息...',
          result: ''
        });

        try {
          // 加载所有批次数据
          that.setData({ 
            progress: '正在加载批次数据...' 
          });
          
          const allData = require('../../all-words-batches.js');
          const totalBatches = allData.totalBatches;
          const batches = allData.batches;
          
          that.setData({ 
            progress: `已加载 ${totalBatches} 个批次，共 ${allData.totalWords} 个单词，开始导入...` 
          });

          let totalSuccess = 0;
          let totalFail = 0;

          // 循环导入每个批次
          for (let i = 0; i < totalBatches; i++) {
            const batchNum = i + 1;
            const batchData = batches[i];
            
            that.setData({ 
              progress: `正在导入第 ${batchNum}/${totalBatches} 批次 (${batchData.length} 个单词)...` 
            });

            try {
              // 调用云函数导入
              const res = await wx.cloud.callFunction({
                name: 'importWords',
                data: { words: batchData }
              });

              if (res.result && res.result.success) {
                totalSuccess += res.result.successCount;
                totalFail += res.result.failCount;
                
                that.setData({ 
                  progress: `批次 ${batchNum}/${totalBatches}: 成功 ${res.result.successCount}, 失败 ${res.result.failCount}`,
                  result: `累计：成功 ${totalSuccess}, 失败 ${totalFail}`
                });
                
                console.log(`✓ 批次 ${batchNum} 完成: ${res.result.message}`);
              }
              
              // 每批之间延迟1秒
              if (i < totalBatches - 1) {
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
              
            } catch (err) {
              console.error(`✗ 批次 ${batchNum} 失败:`, err);
              that.setData({ 
                progress: `批次 ${batchNum}/${totalBatches}: 失败 - ${err.message}` 
              });
              // 继续下一批
              await new Promise(resolve => setTimeout(resolve, 1000));
            }
          }

          that.setData({
            importing: false,
            progress: '🎉 全部导入完成！',
            result: `总计：\n成功: ${totalSuccess} 个\n失败: ${totalFail} 个\n\n已导入 ${totalSuccess} 个单词到数据库！`
          });

          wx.showModal({
            title: '导入完成',
            content: `成功导入 ${totalSuccess} 个单词！\n失败 ${totalFail} 个\n\n现在可以返回首页测试搜索功能了。`,
            showCancel: false
          });

        } catch (err) {
          console.error('导入失败:', err);
          that.setData({
            importing: false,
            progress: '导入失败',
            result: err.message || '未知错误'
          });

          wx.showToast({
            title: '导入失败',
            icon: 'none'
          });
        }
      }
    });
  },

  // 检查导入进度
  async checkProgress() {
    try {
      const db = wx.cloud.database();
      const countRes = await db.collection('words').count();
      
      wx.showModal({
        title: '导入进度',
        content: `当前已导入: ${countRes.total} 个单词\n目标: 25,315 个单词\n进度: ${(countRes.total/25315*100).toFixed(2)}%`,
        showCancel: false
      });
    } catch (err) {
      wx.showToast({
        title: '查询失败',
        icon: 'none'
      });
    }
  },

  // 测试搜索功能
  async testSearch() {
    try {
      const db = wx.cloud.database();
      const res = await db.collection('words')
        .where({ word: 'abandon' })
        .get();

      if (res.data.length > 0) {
        wx.showModal({
          title: '测试成功',
          content: `找到单词: ${res.data[0].word}\n释义: ${res.data[0].concise_definition}`,
          showCancel: false
        });
      } else {
        wx.showToast({
          title: '未找到单词，请先导入',
          icon: 'none'
        });
      }
    } catch (err) {
      wx.showToast({
        title: '测试失败',
        icon: 'none'
      });
    }
  },

  // 返回首页
  goHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  }
});

