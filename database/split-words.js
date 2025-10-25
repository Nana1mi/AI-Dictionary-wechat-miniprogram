/**
 * 将25,315个单词分割成多个小文件
 * 每个文件1000个单词，方便小程序分批导入
 */

const fs = require('fs');
const path = require('path');

const INPUT_FILE = path.join(__dirname, 'all-words.json');
const OUTPUT_DIR = path.join(__dirname, '../miniprogram/data/batches');
const BATCH_SIZE = 1000; // 每个文件1000个单词

console.log('📦 开始分割单词数据...\n');

try {
  // 创建输出目录
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`✓ 创建目录: ${OUTPUT_DIR}\n`);
  }

  // 读取数据
  console.log('正在读取数据...');
  const data = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf8'));
  console.log(`✓ 读取成功，共 ${data.length} 个单词\n`);

  // 计算批次数
  const totalBatches = Math.ceil(data.length / BATCH_SIZE);
  console.log(`正在分割为 ${totalBatches} 个批次...\n`);

  // 分批写入文件
  for (let i = 0; i < totalBatches; i++) {
    const start = i * BATCH_SIZE;
    const end = Math.min(start + BATCH_SIZE, data.length);
    const batch = data.slice(start, end);
    
    const batchNum = i + 1;
    const fileName = `batch-${String(batchNum).padStart(3, '0')}.js`;
    const filePath = path.join(OUTPUT_DIR, fileName);
    
    // 写入为JS模块
    const content = `module.exports = ${JSON.stringify(batch, null, 0)};`;
    fs.writeFileSync(filePath, content, 'utf8');
    
    const fileSize = (fs.statSync(filePath).size / 1024).toFixed(2);
    console.log(`  批次 ${batchNum}/${totalBatches}: ${fileName} (${batch.length} 个单词, ${fileSize} KB)`);
  }

  // 生成索引文件
  const indexContent = `// 批次索引
module.exports = {
  totalBatches: ${totalBatches},
  batchSize: ${BATCH_SIZE},
  totalWords: ${data.length}
};
`;
  fs.writeFileSync(path.join(OUTPUT_DIR, 'index.js'), indexContent, 'utf8');
  
  console.log(`\n✅ 分割完成！`);
  console.log(`\n📊 统计信息：`);
  console.log(`  总单词数: ${data.length}`);
  console.log(`  批次数: ${totalBatches}`);
  console.log(`  每批数量: ${BATCH_SIZE}`);
  console.log(`  输出目录: ${OUTPUT_DIR}`);
  
  console.log(`\n📁 生成的文件：`);
  console.log(`  batch-001.js ~ batch-${String(totalBatches).padStart(3, '0')}.js`);
  console.log(`  index.js (索引文件)`);
  
  console.log(`\n🚀 下一步：`);
  console.log(`1. 在微信开发者工具中编译项目`);
  console.log(`2. 打开测试页面 pages/test/test`);
  console.log(`3. 点击"导入全部单词"按钮`);
  console.log(`4. 等待自动分批导入完成（约30-60分钟）\n`);
  
} catch (err) {
  console.error('\n❌ 分割失败:', err.message);
  process.exit(1);
}

