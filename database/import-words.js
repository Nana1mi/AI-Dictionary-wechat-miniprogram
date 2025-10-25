/**
 * 词库导入脚本
 * 使用Node.js运行此脚本，将词库JSON文件导入到微信云数据库
 * 
 * 使用方法:
 * 1. 安装依赖: npm install wx-server-sdk fs path
 * 2. 配置云开发环境ID
 * 3. 运行: node import-words.js
 */

const cloud = require('wx-server-sdk');
const fs = require('fs');
const path = require('path');

// 初始化云开发环境
cloud.init({
  env: 'cloud1-4gmunygh75a690ef' // 替换为你的云开发环境ID
});

const db = cloud.database();
const _ = db.command;

// 词库文件路径（相对于项目根目录）
const DICTIONARY_PATH = path.join(__dirname, '../../dictionary');

// 批量导入配置
const BATCH_SIZE = 20; // 每批导入数量（降低到20，避免超时）
const DELAY_MS = 2000; // 每批之间的延迟（增加到2秒，避免频率限制）

/**
 * 读取单个词条文件
 */
function readWordFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    console.error(`读取文件失败: ${filePath}`, err);
    return null;
  }
}

/**
 * 获取所有词条文件
 */
function getAllWordFiles() {
  try {
    const files = fs.readdirSync(DICTIONARY_PATH);
    return files
      .filter(file => file.endsWith('.json'))
      .map(file => path.join(DICTIONARY_PATH, file));
  } catch (err) {
    console.error('读取词库目录失败:', err);
    return [];
  }
}

/**
 * 批量导入词条（优化版：逐个导入避免超时）
 */
async function batchImport(words) {
  let successCount = 0;
  let failCount = 0;
  
  for (const word of words) {
    try {
      await db.collection('words').add({
        data: word
      });
      successCount++;
    } catch (err) {
      console.error(`导入失败: ${word.word}`, err.message);
      failCount++;
      // 如果是重复键错误，继续导入
      if (err.message && err.message.includes('duplicate')) {
        console.log(`跳过重复单词: ${word.word}`);
      }
    }
    // 每个词之间也加小延迟，避免请求过快
    await delay(100);
  }
  
  console.log(`  成功: ${successCount}, 失败: ${failCount}`);
  return successCount > 0;
}

/**
 * 延迟函数
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 主函数
 */
async function main() {
  console.log('开始导入词库...');
  console.log('词库路径:', DICTIONARY_PATH);
  
  // 获取所有词条文件
  const wordFiles = getAllWordFiles();
  console.log(`共找到 ${wordFiles.length} 个词条文件`);
  
  if (wordFiles.length === 0) {
    console.error('未找到词条文件，请检查路径是否正确');
    return;
  }
  
  // 读取所有词条
  const words = [];
  for (let i = 0; i < wordFiles.length; i++) {
    const wordData = readWordFile(wordFiles[i]);
    if (wordData) {
      words.push(wordData);
    }
    
    // 显示进度
    if ((i + 1) % 1000 === 0) {
      console.log(`已读取 ${i + 1}/${wordFiles.length} 个文件`);
    }
  }
  
  console.log(`成功读取 ${words.length} 个词条`);
  
  // 分批导入
  let imported = 0;
  let failed = 0;
  
  for (let i = 0; i < words.length; i += BATCH_SIZE) {
    const batch = words.slice(i, i + BATCH_SIZE);
    const batchNumber = Math.floor(i / BATCH_SIZE) + 1;
    const totalBatches = Math.ceil(words.length / BATCH_SIZE);
    
    console.log(`\n正在导入第 ${batchNumber}/${totalBatches} 批 (${batch.length} 个词条)...`);
    
    const success = await batchImport(batch);
    
    if (success) {
      imported += batch.length;
      console.log(`✓ 成功导入 ${batch.length} 个词条`);
    } else {
      failed += batch.length;
      console.error(`✗ 导入失败`);
    }
    
    // 显示总体进度
    console.log(`总进度: ${imported}/${words.length} (成功), ${failed} (失败)`);
    
    // 延迟，避免请求过于频繁
    if (i + BATCH_SIZE < words.length) {
      console.log(`等待 ${DELAY_MS}ms...`);
      await delay(DELAY_MS);
    }
  }
  
  console.log('\n导入完成！');
  console.log(`总计: ${words.length} 个词条`);
  console.log(`成功: ${imported} 个`);
  console.log(`失败: ${failed} 个`);
  
  // 创建索引
  console.log('\n正在创建索引...');
  try {
    await db.collection('words').createIndex({
      keys: { word: 1 },
      unique: true
    });
    console.log('✓ 索引创建成功');
  } catch (err) {
    console.error('✗ 索引创建失败:', err);
  }
}

// 运行脚本
main().catch(err => {
  console.error('脚本执行失败:', err);
  process.exit(1);
});

