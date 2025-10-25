/**
 * 生成单个文件包含所有批次数据
 * 避免动态 require 问题
 */

const fs = require('fs');
const path = require('path');

const INPUT_FILE = path.join(__dirname, 'all-words.json');
const OUTPUT_FILE = path.join(__dirname, '../miniprogram/all-words-batches.js');
const BATCH_SIZE = 50; // 减小到50个，避免云函数超时

console.log('📦 开始生成批次数据文件...\n');

try {
  // 读取数据
  console.log('正在读取数据...');
  const data = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf8'));
  console.log(`✓ 读取成功，共 ${data.length} 个单词\n`);

  // 分批
  const totalBatches = Math.ceil(data.length / BATCH_SIZE);
  const batches = [];
  
  console.log(`正在分割为 ${totalBatches} 个批次...\n`);
  
  for (let i = 0; i < totalBatches; i++) {
    const start = i * BATCH_SIZE;
    const end = Math.min(start + BATCH_SIZE, data.length);
    const batch = data.slice(start, end);
    batches.push(batch);
    
    const batchNum = i + 1;
    console.log(`  批次 ${batchNum}/${totalBatches}: ${batch.length} 个单词`);
  }

  // 生成单个JS文件
  console.log('\n正在生成文件...');
  const content = `// 所有单词数据（分批）
// 自动生成，请勿手动编辑

module.exports = {
  totalBatches: ${totalBatches},
  batchSize: ${BATCH_SIZE},
  totalWords: ${data.length},
  batches: ${JSON.stringify(batches, null, 0)}
};
`;
  
  fs.writeFileSync(OUTPUT_FILE, content, 'utf8');
  
  const fileSize = (fs.statSync(OUTPUT_FILE).size / 1024 / 1024).toFixed(2);
  
  console.log('\n✅ 生成完成！');
  console.log(`\n📊 文件信息：`);
  console.log(`  位置: ${OUTPUT_FILE}`);
  console.log(`  大小: ${fileSize} MB`);
  console.log(`  批次数: ${totalBatches}`);
  console.log(`  总单词数: ${data.length}`);
  
  console.log(`\n🚀 下一步：`);
  console.log(`1. 在微信开发者工具中点击"编译"按钮`);
  console.log(`2. 打开测试页面 pages/test/test`);
  console.log(`3. 点击"导入全部单词"按钮`);
  console.log(`4. 等待自动分批导入完成\n`);
  
} catch (err) {
  console.error('\n❌ 生成失败:', err.message);
  process.exit(1);
}

