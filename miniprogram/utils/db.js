/**
 * 数据库操作工具函数
 */

const db = wx.cloud.database();
const _ = db.command;

/**
 * 搜索单词（模糊匹配）
 * @param {string} keyword 搜索关键词
 * @param {number} limit 返回数量限制
 */
export async function searchWord(keyword, limit = 20) {
  try {
    const res = await db.collection('words')
      .where({
        word: db.RegExp({
          regexp: keyword,
          options: 'i'
        })
      })
      .limit(limit)
      .get();
    return res.data;
  } catch (err) {
    console.error('搜索单词失败:', err);
    throw err;
  }
}

/**
 * 获取单词详情
 * @param {string} word 单词
 */
export async function getWordDetail(word) {
  try {
    const res = await db.collection('words')
      .where({ word: word.toLowerCase() })
      .get();
    return res.data.length > 0 ? res.data[0] : null;
  } catch (err) {
    console.error('获取单词详情失败:', err);
    throw err;
  }
}

/**
 * 添加查询历史
 * @param {string} word 单词
 * @param {string} openid 用户openid（可选）
 */
export async function addHistory(word, openid = null) {
  try {
    const data = {
      word: word,
      queried_at: new Date()
    };
    
    if (openid) {
      // 如果有openid，保存到云端
      await db.collection('user_history').add({
        data: data
      });
    } else {
      // 否则保存到本地
      let history = wx.getStorageSync('local_history') || [];
      history.unshift(data);
      // 最多保存100条
      if (history.length > 100) {
        history = history.slice(0, 100);
      }
      wx.setStorageSync('local_history', history);
    }
  } catch (err) {
    console.error('添加历史记录失败:', err);
  }
}

/**
 * 获取查询历史
 * @param {string} openid 用户openid（可选）
 * @param {number} limit 返回数量限制
 */
export async function getHistory(openid = null, limit = 50) {
  try {
    if (openid) {
      // 从云端获取
      const res = await db.collection('user_history')
        .orderBy('queried_at', 'desc')
        .limit(limit)
        .get();
      return res.data;
    } else {
      // 从本地获取
      const history = wx.getStorageSync('local_history') || [];
      return history.slice(0, limit);
    }
  } catch (err) {
    console.error('获取历史记录失败:', err);
    return [];
  }
}

/**
 * 清空查询历史
 * @param {string} openid 用户openid（可选）
 */
export async function clearHistory(openid = null) {
  try {
    if (openid) {
      // 清空云端历史
      const res = await db.collection('user_history')
        .where({
          _openid: openid
        })
        .remove();
      return res;
    } else {
      // 清空本地历史
      wx.removeStorageSync('local_history');
    }
  } catch (err) {
    console.error('清空历史记录失败:', err);
    throw err;
  }
}

/**
 * 添加收藏
 * @param {string} wordId 单词ID
 * @param {string} word 单词
 */
export async function addFavorite(wordId, word) {
  try {
    const res = await db.collection('user_favorites').add({
      data: {
        word_id: wordId,
        word: word,
        created_at: new Date()
      }
    });
    return res;
  } catch (err) {
    console.error('添加收藏失败:', err);
    throw err;
  }
}

/**
 * 取消收藏
 * @param {string} wordId 单词ID
 */
export async function removeFavorite(wordId) {
  try {
    const res = await db.collection('user_favorites')
      .where({
        word_id: wordId
      })
      .remove();
    return res;
  } catch (err) {
    console.error('取消收藏失败:', err);
    throw err;
  }
}

/**
 * 检查是否已收藏
 * @param {string} wordId 单词ID
 */
export async function checkFavorite(wordId) {
  try {
    const res = await db.collection('user_favorites')
      .where({
        word_id: wordId
      })
      .get();
    return res.data.length > 0;
  } catch (err) {
    console.error('检查收藏状态失败:', err);
    return false;
  }
}

/**
 * 获取收藏列表
 * @param {number} limit 返回数量限制
 */
export async function getFavorites(limit = 100) {
  try {
    const res = await db.collection('user_favorites')
      .orderBy('created_at', 'desc')
      .limit(limit)
      .get();
    
    // 获取每个收藏的单词详情
    const favorites = [];
    for (const fav of res.data) {
      const wordDetail = await getWordDetail(fav.word);
      if (wordDetail) {
        favorites.push({
          ...fav,
          wordDetail: wordDetail
        });
      }
    }
    return favorites;
  } catch (err) {
    console.error('获取收藏列表失败:', err);
    return [];
  }
}

/**
 * 获取随机单词（每日一词）
 */
export async function getRandomWord() {
  try {
    // 获取总数
    const countRes = await db.collection('words').count();
    const total = countRes.total;
    
    // 随机跳过一定数量
    const skip = Math.floor(Math.random() * total);
    
    const res = await db.collection('words')
      .skip(skip)
      .limit(1)
      .get();
    
    return res.data.length > 0 ? res.data[0] : null;
  } catch (err) {
    console.error('获取随机单词失败:', err);
    return null;
  }
}

