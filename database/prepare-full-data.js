/**
 * 准备完整词库数据（25,315个单词）
 * 将dictionary目录下的所有JSON文件合并成一个文件
 * 用于云开发控制台批量导入
 */

const fs = require('fs');
const path = require('path');

// 配置
const DICTIONARY_PATH = path.join(__dirname, '../../dictionary');
const OUTPUT_FILE = path.join(__dirname, 'all-words.json');

/**
 * 读取单个词条文件
 */
function readWordFile(filePath) {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error(`读取文件失败: ${filePath}`, err.message);
    return null;
  }
}

/**
 * 获取所有词条文件
 */
function getWordFiles() {
  try {
    return fs.readdirSync(DICTIONARY_PATH)
      .filter(f => f.endsWith('.json'))
      .map(f => path.join(DICTIONARY_PATH, f));
  } catch (err) {
    console.error('读取词库目录失败:', err);
    process.exit(1);
  }
}

/**
 * 主函数
 */
function main() {
  console.log('📚 开始准备完整词库数据...\n');

  const wordFiles = getWordFiles();
  console.log(`找到 ${wordFiles.length} 个单词文件\n`);

  const allWords = [];
  let successCount = 0;
  let failCount = 0;

  console.log('正在读取单词...');
  const startTime = Date.now();

  for (let i = 0; i < wordFiles.length; i++) {
    const filePath = wordFiles[i];
    const wordData = readWordFile(filePath);

    if (wordData) {
      allWords.push(wordData);
      successCount++;
    } else {
      failCount++;
    }

    // 每1000个显示进度
    if ((i + 1) % 1000 === 0) {
      const progress = ((i + 1) / wordFiles.length * 100).toFixed(1);
      console.log(`  进度: ${i + 1}/${wordFiles.length} (${progress}%)`);
    }
  }

  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  console.log(`\n读取完成！耗时 ${duration} 秒`);
  console.log(`  成功: ${successCount}`);
  console.log(`  失败: ${failCount}\n`);

  // 写入文件
  console.log('正在生成JSON文件...');
  try {
    const jsonContent = JSON.stringify(allWords, null, 2);
    fs.writeFileSync(OUTPUT_FILE, jsonContent, 'utf8');
    
    const fileSize = (fs.statSync(OUTPUT_FILE).size / 1024 / 1024).toFixed(2);
    
    console.log('\n✅ 成功生成完整词库数据！');
    console.log(`  文件位置: ${OUTPUT_FILE}`);
    console.log(`  单词数量: ${allWords.length}`);
    console.log(`  文件大小: ${fileSize} MB\n`);

    // 显示前10个单词
    console.log('包含的单词（前10个）:');
    allWords.slice(0, 10).forEach((word, index) => {
      console.log(`  ${index + 1}. ${word.word} - ${word.concise_definition}`);
    });

    console.log('\n使用方法：');
    console.log('1. 打开微信开发者工具');
    console.log('2. 点击"云开发" → "数据库"');
    console.log('3. 选择 words 集合');
    console.log('4. 点击"导入"按钮');
    console.log('5. 选择 all-words.json 文件');
    console.log('6. 点击确定导入');
    console.log('\n导入时间预估: 5-10分钟');
    console.log('导入完成后即可使用小程序的所有功能！\n');

  } catch (err) {
    console.error('\n❌ 生成文件失败:', err);
    process.exit(1);
  }
}

// 运行
main();

