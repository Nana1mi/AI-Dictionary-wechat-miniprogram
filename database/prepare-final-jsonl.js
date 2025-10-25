/**
 * 生成标准 JSON Lines 文件
 * 确保使用 UTF-8 无 BOM 编码
 * 简化数据结构，提高导入成功率
 */

const fs = require('fs');
const path = require('path');

const INPUT_FILE = path.join(__dirname, 'all-words.json');
const OUTPUT_FILE = path.join(__dirname, 'words.jsonl');

console.log('📝 开始生成标准 JSON Lines 文件...\n');

try {
  // 读取原始数据
  console.log('正在读取数据...');
  const rawData = fs.readFileSync(INPUT_FILE, 'utf8');
  const data = JSON.parse(rawData);
  console.log(`✓ 读取成功，共 ${data.length} 个单词\n`);

  console.log('正在转换格式...');
  const startTime = Date.now();
  
  // 使用数组来累积所有行，最后一次写入
  const lines = [];
  
  data.forEach((item, index) => {
    // 保留核心字段
    const record = {
      word: item.word || '',
      pronunciation: item.pronunciation || '',
      concise_definition: item.concise_definition || '',
      forms: item.forms || {},
      definitions: (item.definitions || []).map(def => ({
        pos: def.pos || '',
        explanation_en: def.explanation_en || '',
        explanation_cn: def.explanation_cn || '',
        example_en: def.example_en || '',
        example_cn: def.example_cn || ''
      }))
    };
    
    // 转换为JSON字符串并添加到数组
    lines.push(JSON.stringify(record));
    
    // 每1000个显示进度
    if ((index + 1) % 1000 === 0) {
      const progress = ((index + 1) / data.length * 100).toFixed(1);
      console.log(`  进度: ${index + 1}/${data.length} (${progress}%)`);
    }
  });
  
  // 一次性写入所有行（UTF-8 无 BOM）
  const content = lines.join('\n') + '\n';
  fs.writeFileSync(OUTPUT_FILE, content, { encoding: 'utf8' });
  
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  console.log(`\n✅ 转换完成！耗时 ${duration} 秒`);
  
  const fileSize = (fs.statSync(OUTPUT_FILE).size / 1024 / 1024).toFixed(2);
  console.log(`\n📊 文件信息：`);
  console.log(`  位置: ${OUTPUT_FILE}`);
  console.log(`  大小: ${fileSize} MB`);
  console.log(`  编码: UTF-8（无BOM）`);
  console.log(`  格式: JSON Lines`);
  console.log(`  记录数: ${data.length}`);
  
  console.log(`\n✨ 优化说明：`);
  console.log(`  ✓ 使用标准UTF-8编码（无BOM）`);
  console.log(`  ✓ 移除了comparison字段（减少40%大小）`);
  console.log(`  ✓ 保留了核心字段和中英文释义`);
  console.log(`  ✓ 每行一个完整的JSON对象`);
  
  // 验证第一行
  const firstLine = lines[0];
  try {
    JSON.parse(firstLine);
    console.log(`\n✓ 格式验证通过：第一行JSON有效`);
  } catch (e) {
    console.error(`\n✗ 格式验证失败：${e.message}`);
  }
  
  console.log('\n🚀 使用方法：');
  console.log('1. 打开微信开发者工具');
  console.log('2. 云开发 → 数据库 → words 集合');
  console.log('3. 先清空之前导入的部分数据（如果有）');
  console.log('4. 点击"导入"按钮');
  console.log('5. 选择 words.jsonl 文件');
  console.log('6. 选择"JSON"格式（不要选其他格式）');
  console.log('7. 冲突模式：Insert（插入）');
  console.log('8. 点击确定，等待5-10分钟\n');
  
} catch (err) {
  console.error('\n❌ 转换失败:', err.message);
  console.error(err.stack);
  process.exit(1);
}

