/**
 * 生成简化版 JSON Lines 文件
 * 只保留核心字段，减少数据大小，提高导入成功率
 */

const fs = require('fs');
const path = require('path');

const INPUT_FILE = path.join(__dirname, 'all-words.json');
const OUTPUT_FILE = path.join(__dirname, 'all-words-simple.jsonl');

console.log('📝 开始生成简化版数据...\n');

try {
  // 读取原始数据
  console.log('正在读取数据...');
  const data = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf8'));
  console.log(`✓ 读取成功，共 ${data.length} 个单词\n`);

  console.log('正在简化并转换格式...');
  const startTime = Date.now();
  
  const writeStream = fs.createWriteStream(OUTPUT_FILE, { encoding: 'utf8' });
  
  data.forEach((item, index) => {
    // 只保留核心字段
    const simplified = {
      word: item.word || '',
      pronunciation: item.pronunciation || '',
      concise_definition: item.concise_definition || '',
      forms: item.forms || {},
      definitions: item.definitions ? item.definitions.map(def => ({
        pos: def.pos || '',
        explanation_en: def.explanation_en || '',
        explanation_cn: def.explanation_cn || '',
        example_en: def.example_en || '',
        example_cn: def.example_cn || ''
      })) : []
    };
    
    // 写入一行 JSON
    writeStream.write(JSON.stringify(simplified) + '\n');
    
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
    console.log(`  字段: word, pronunciation, concise_definition, forms, definitions`);
    
    console.log('\n✨ 简化内容：');
    console.log('  - 移除了 comparison 字段（对比分析）');
    console.log('  - 保留了核心释义和例句');
    console.log('  - 文件更小，导入更快');
    
    console.log('\n使用方法：');
    console.log('1. 打开微信开发者工具');
    console.log('2. 云开发 → 数据库 → words 集合');
    console.log('3. 点击"导入"按钮');
    console.log('4. 选择 all-words-simple.jsonl 文件');
    console.log('5. 确认导入\n');
  });
  
} catch (err) {
  console.error('\n❌ 转换失败:', err.message);
  process.exit(1);
}

