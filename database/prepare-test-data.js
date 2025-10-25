/**
 * 准备测试数据（100个单词）
 * 用于快速测试小程序功能
 */

const fs = require('fs');
const path = require('path');

const DICTIONARY_PATH = path.join(__dirname, '../../dictionary');

console.log('正在准备测试数据...\n');

try {
  // 读取前100个单词文件
  const files = fs.readdirSync(DICTIONARY_PATH)
    .filter(f => f.endsWith('.json'))
    .slice(0, 100);
  
  console.log(`找到 ${files.length} 个单词文件`);
  
  const words = [];
  
  for (const file of files) {
    try {
      const filePath = path.join(DICTIONARY_PATH, file);
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      words.push(data);
    } catch (err) {
      console.error(`读取失败: ${file}`);
    }
  }
  
  // 保存为JSON文件
  const outputFile = path.join(__dirname, 'test-100-words.json');
  fs.writeFileSync(outputFile, JSON.stringify(words, null, 2));
  
  console.log(`\n✓ 成功生成测试数据！`);
  console.log(`  文件位置: ${outputFile}`);
  console.log(`  单词数量: ${words.length}`);
  console.log(`  文件大小: ${(fs.statSync(outputFile).size / 1024).toFixed(2)} KB`);
  
  // 显示包含的单词
  console.log(`\n包含的单词（前10个）:`);
  words.slice(0, 10).forEach((word, i) => {
    console.log(`  ${i + 1}. ${word.word} - ${word.concise_definition}`);
  });
  
  console.log('\n使用方法：');
  console.log('1. 打开微信开发者工具');
  console.log('2. 点击"云开发" → "数据库"');
  console.log('3. 选择 words 集合');
  console.log('4. 点击"导入"按钮');
  console.log('5. 选择 test-100-words.json 文件');
  console.log('6. 点击确定导入');
  console.log('\n导入成功后就可以测试小程序的搜索功能了！');
  
} catch (err) {
  console.error('生成失败:', err);
}

