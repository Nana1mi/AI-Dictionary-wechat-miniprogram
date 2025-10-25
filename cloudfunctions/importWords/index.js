// 云函数：批量导入单词
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const { words } = event; // 接收要导入的单词数组
  
  if (!words || !Array.isArray(words)) {
    return {
      success: false,
      message: '参数错误：需要words数组'
    };
  }
  
  let successCount = 0;
  let failCount = 0;
  const errors = [];
  
  for (const word of words) {
    try {
      await db.collection('words').add({
        data: word
      });
      successCount++;
    } catch (err) {
      failCount++;
      // 记录前5个错误
      if (errors.length < 5) {
        errors.push({
          word: word.word,
          error: err.message
        });
      }
    }
  }
  
  return {
    success: true,
    successCount,
    failCount,
    errors,
    message: `成功: ${successCount}, 失败: ${failCount}`
  };
};

