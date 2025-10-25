/**
 * 通过云函数导入词库（推荐方案）
 * 不需要配置腾讯云密钥！
 * 
 * 使用步骤：
 * 1. 先在微信开发者工具中部署 cloudfunctions/importWords 云函数
 * 2. 在小程序中运行此脚本
 */

const fs = require('fs');
const path = require('path');

// 词库路径
const DICTIONARY_PATH = path.join(__dirname, '../../dictionary');

// 配置
const BATCH_SIZE = 50;  // 每批导入50个单词
const DELAY_MS = 2000;   // 每批延迟2秒

/**
 * 读取所有词库文件
 */
function getAllWords() {
  const files = fs.readdirSync(DICTIONARY_PATH)
    .filter(f => f.endsWith('.json'));
  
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
  
  return words;
}

/**
 * 生成调用云函数的代码
 */
function generateCode() {
  const words = getAllWords();
  console.log(`\n成功读取 ${words.length} 个单词`);
  
  // 分批
  const batches = [];
  for (let i = 0; i < words.length; i += BATCH_SIZE) {
    batches.push(words.slice(i, i + BATCH_SIZE));
  }
  
  console.log(`\n将分 ${batches.length} 批导入`);
  
  // 生成代码文件
  const codeLines = [
    '// 在微信开发者工具的Console中运行此代码',
    '// 或者在小程序页面的onLoad中调用',
    '',
    'async function importAllWords() {',
    `  const batches = ${JSON.stringify(batches, null, 2)};`,
    '',
    '  console.log(`开始导入 ${batches.length} 批单词`);',
    '',
    '  let totalSuccess = 0;',
    '  let totalFail = 0;',
    '',
    '  for (let i = 0; i < batches.length; i++) {',
    '    console.log(`\\n导入第 ${i + 1}/${batches.length} 批...`);',
    '',
    '    try {',
    '      const res = await wx.cloud.callFunction({',
    '        name: "importWords",',
    '        data: { words: batches[i] }',
    '      });',
    '',
    '      if (res.result.success) {',
    '        totalSuccess += res.result.successCount;',
    '        totalFail += res.result.failCount;',
    '        console.log(`✓ ${res.result.message}`);',
    '      } else {',
    '        console.error(`✗ ${res.result.message}`);',
    '      }',
    '    } catch (err) {',
    '      console.error(`✗ 批次 ${i + 1} 失败:`, err);',
    '    }',
    '',
    '    // 延迟',
    `    if (i < batches.length - 1) {`,
    `      await new Promise(r => setTimeout(r, ${DELAY_MS}));`,
    '    }',
    '  }',
    '',
    '  console.log(`\\n导入完成！`);',
    '  console.log(`成功: ${totalSuccess}`);',
    '  console.log(`失败: ${totalFail}`);',
    '}',
    '',
    '// 执行导入',
    'importAllWords().catch(console.error);'
  ];
  
  const outputFile = path.join(__dirname, 'import-code.js');
  fs.writeFileSync(outputFile, codeLines.join('\n'));
  
  console.log(`\n✓ 代码已生成: ${outputFile}`);
  console.log('\n请按以下步骤操作：');
  console.log('1. 部署云函数 cloudfunctions/importWords');
  console.log('2. 在微信开发者工具的Console中运行生成的代码');
  console.log('3. 或者复制代码到小程序页面的onLoad中执行');
}

// 运行
generateCode();

