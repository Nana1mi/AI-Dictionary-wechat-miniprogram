/**
 * OpenAI API 封装
 */

/**
 * 调用OpenAI API进行智能问答
 * @param {string} question 问题
 * @param {string} apiKey API密钥
 * @param {string} context 上下文信息（可选）
 */
export async function askAI(question, apiKey, context = '') {
  if (!apiKey) {
    throw new Error('请先设置OpenAI API密钥');
  }
  
  return new Promise((resolve, reject) => {
    wx.request({
      url: 'https://api.openai.com/v1/chat/completions',
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      data: {
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: '你是一个专业的英语词典助手，擅长解释单词用法、辨析近义词、提供例句等。请用简洁清晰的中英文回答用户的问题。'
          },
          ...(context ? [{
            role: 'system',
            content: `当前单词信息：${context}`
          }] : []),
          {
            role: 'user',
            content: question
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      },
      timeout: 30000,
      success: (res) => {
        if (res.statusCode === 200 && res.data.choices && res.data.choices.length > 0) {
          resolve({
            success: true,
            answer: res.data.choices[0].message.content
          });
        } else {
          reject(new Error('API返回异常'));
        }
      },
      fail: (err) => {
        console.error('API调用失败:', err);
        reject(err);
      }
    });
  });
}

/**
 * 使用AI解释两个单词的区别
 * @param {string} word1 单词1
 * @param {string} word2 单词2
 * @param {string} apiKey API密钥
 */
export async function compareWords(word1, word2, apiKey) {
  const question = `请详细解释"${word1}"和"${word2}"这两个英文单词的区别，包括：
1. 含义差异
2. 使用场景
3. 各举一个例句
请用中英文对照的方式回答。`;
  
  return askAI(question, apiKey);
}

/**
 * 使用AI生成例句
 * @param {string} word 单词
 * @param {string} apiKey API密钥
 */
export async function generateExamples(word, apiKey) {
  const question = `请为英文单词"${word}"生成3个实用的例句，每个例句都要提供中文翻译。`;
  
  return askAI(question, apiKey);
}

/**
 * 设置API密钥
 * @param {string} apiKey API密钥
 */
export function setApiKey(apiKey) {
  try {
    wx.setStorageSync('openai_api_key', apiKey);
    return true;
  } catch (e) {
    console.error('保存API密钥失败:', e);
    return false;
  }
}

/**
 * 获取API密钥
 */
export function getApiKey() {
  try {
    return wx.getStorageSync('openai_api_key') || '';
  } catch (e) {
    console.error('读取API密钥失败:', e);
    return '';
  }
}

/**
 * 测试API密钥是否有效
 * @param {string} apiKey API密钥
 */
export async function testApiKey(apiKey) {
  try {
    const result = await askAI('Hello', apiKey);
    return result.success;
  } catch (e) {
    return false;
  }
}

