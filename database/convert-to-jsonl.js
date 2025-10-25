/**
 * 将 JSON 数组格式转换为 JSON Lines 格式
 * JSON Lines: 每行一个独立的 JSON 对象
 */

const fs = require('fs');
const path = require('path');

const INPUT_FILE = path.join(__dirname, 'all-words.json');
const OUTPUT_FILE = path.join(__dirname, 'all-words.jsonl');

console.log('📝 开始转换格式...\n');
console.log(`输入文件: ${INPUT_FILE}`);
console.log(`输出文件: ${OUTPUT_FILE}\n`);

try {
  // 读取 JSON 数组
  console.log('正在读取数据...');
  const data = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf8'));
  console.log(`✓ 读取成功，共 ${data.length} 个单词\n`);

  // 转换为 JSON Lines 格式
  console.log('正在转换格式...');
  const startTime = Date.now();
  
  const writeStream = fs.createWriteStream(OUTPUT_FILE);
  
  data.forEach((item, index) => {
    writeStream.write(JSON.stringify(item) + '\n');
    
    // 每1000个显示进度
    if ((index + 1) % 1000 === 0) {
      const progress = ((index + 1) / data.length * 100).toFixed(1);
      console.log(`  进度: ${index + 1}/${data.length} (${progress}%)`);
    }
  });
  
  writeStream.end(() => {
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);
    
    console.log(`\n✅ 转换完成！耗时 ${duration} 秒`);
    
    const fileSize = (fs.statSync(OUTPUT_FILE).size / 1024 / 1024).toFixed(2);
    console.log(`\n文件信息：`);
    console.log(`  位置: ${OUTPUT_FILE}`);
    console.log(`  大小: ${fileSize} MB`);
    console.log(`  格式: JSON Lines (.jsonl)`);
    console.log(`  记录数: ${data.length}`);
    
    console.log('\n使用方法：');
    console.log('1. 打开微信开发者工具');
    console.log('2. 云开发 → 数据库 → words 集合');
    console.log('3. 点击"导入"按钮');
    console.log('4. 选择 all-words.jsonl 文件');
    console.log('5. 确认导入\n');
  });
  
} catch (err) {
  console.error('\n❌ 转换失败:', err.message);
  process.exit(1);
}

