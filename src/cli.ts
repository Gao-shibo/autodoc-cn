#!/usr/bin/env node
/**
 * AutoDoc CN - CLI 入口
 * 用法: autodoc [options]
 */

import * as path from 'path';
import { DocConfig, ParsedFile } from './types';
import { CodeParser } from './parser';
import { DocGenerator } from './generator';

function parseArgs(): DocConfig {
  const args = process.argv.slice(2);

  const config: DocConfig = {
    sourceRoot: '.',
    outputDir: './docs',
    projectName: '',
    language: 'zh-CN',
    exclude: [],
    extensions: ['.ts', '.tsx', '.js', '.jsx', '.py'],
    generateArchitecture: true,
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--input':
      case '-i':
        config.sourceRoot = args[++i] || '.';
        break;
      case '--output':
      case '-o':
        config.outputDir = args[++i] || './docs';
        break;
      case '--name':
      case '-n':
        config.projectName = args[++i] || '';
        break;
      case '--exclude':
      case '-e':
        config.exclude = (args[++i] || '').split(',').map(s => s.trim());
        break;
      case '--extensions':
        config.extensions = (args[++i] || '').split(',').map(s => s.trim());
        break;
      case '--no-arch':
        config.generateArchitecture = false;
        break;
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
      case '--version':
      case '-v':
        console.log('autodoc-cn v1.0.0');
        process.exit(0);
    }
  }

  // 自动检测项目名
  if (!config.projectName) {
    try {
      const pkg = require(path.resolve(config.sourceRoot, 'package.json'));
      config.projectName = pkg.name || path.basename(path.resolve(config.sourceRoot));
    } catch {
      config.projectName = path.basename(path.resolve(config.sourceRoot));
    }
  }

  return config;
}

function printHelp(): void {
  console.log(`
╔══════════════════════════════════════════════╗
║        📝 AutoDoc CN v1.0.0                  ║
║    AI 驱动的中文代码文档生成器                ║
╚══════════════════════════════════════════════╝

用法: autodoc [选项]

选项:
  -i, --input <dir>      源代码目录 (默认: .)
  -o, --output <dir>     文档输出目录 (默认: ./docs)
  -n, --name <name>      项目名称 (默认: 自动检测)
  -e, --exclude <dirs>   排除目录，逗号分隔
  --extensions <exts>    文件扩展名，逗号分隔
  --no-arch              不生成架构图
  -h, --help             显示帮助
  -v, --version          显示版本

示例:
  autodoc                          # 当前目录生成文档
  autodoc -i ./src -o ./docs/api   # 指定源码和输出目录
  autodoc -e test,fixtures         # 排除测试目录

支持语言: TypeScript, JavaScript, Python, Vue, Go, Rust
`);
}

async function main(): Promise<void> {
  console.log('\n🦞 AutoDoc CN - 开始生成文档...\n');

  const config = parseArgs();
  console.log(`📁 源码目录: ${path.resolve(config.sourceRoot)}`);
  console.log(`📄 输出目录: ${path.resolve(config.outputDir)}`);
  console.log(`📝 项目名称: ${config.projectName}`);
  console.log('');

  // 解析代码
  const parser = new CodeParser(config);
  const files = parser.scanFiles();

  if (files.length === 0) {
    console.log('⚠️  未找到需要解析的源代码文件');
    console.log(`   支持的扩展名: ${config.extensions.join(', ')}`);
    process.exit(0);
  }

  console.log(`🔍 发现 ${files.length} 个源文件\n`);

  const parsedFiles = files.map(f => {
    process.stdout.write(`  📄 解析: ${path.relative(config.sourceRoot, f)}...`);
    const result = parser.parseFile(f);
    const summary = [];
    if (result.functions.length > 0) summary.push(`${result.functions.length} 函数`);
    if (result.classes.length > 0) summary.push(`${result.classes.length} 类`);
    console.log(` ${summary.join(', ') || '无导出'}`);
    return result;
  });

  console.log('');

  // 生成文档
  const docs = {
    projectName: config.projectName,
    overview: generateOverview(parsedFiles, config.projectName),
    architecture: generateArchitectureDesc(parsedFiles),
    files: parsedFiles,
    generatedAt: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
  };

  const generator = new DocGenerator(docs);
  const written = generator.generate(path.resolve(config.outputDir));

  console.log(`\n✅ 文档生成完成!`);
  console.log(`📂 输出目录: ${path.resolve(config.outputDir)}`);
  console.log(`📊 生成文件数: ${written.length}`);
  console.log(`\n入口: ${path.resolve(config.outputDir, 'README.md')}\n`);
}

function generateOverview(files: ParsedFile[], projectName: string): string {
  const totalFunctions = files.reduce((sum, f) => sum + f.functions.length, 0);
  const totalClasses = files.reduce((sum, f) => sum + f.classes.length, 0);
  const languages = [...new Set(files.map(f => f.language))];

  return [
    `${projectName} 是一个包含 ${files.length} 个源文件的项目，`,
    `总计 ${totalFunctions} 个函数、${totalClasses} 个类。`,
    `使用 ${languages.join('、')} 开发。`,
    '',
    `本文档由 AutoDoc CN 自动生成，提供完整的中文 API 参考。`,
  ].join('\n');
}

function generateArchitectureDesc(files: ParsedFile[]): string {
  if (files.length <= 3) {
    return `项目结构简单，包含 ${files.length} 个源文件，各模块职责清晰。`;
  }

  const byDir: Record<string, number> = {};
  for (const file of files) {
    const dir = path.dirname(file.relativePath);
    byDir[dir] = (byDir[dir] || 0) + 1;
  }

  const dirs = Object.entries(byDir).sort((a, b) => b[1] - a[1]);
  const desc = dirs.map(([dir, count]) => `- \`${dir === '.' ? '根目录' : dir}\`：${count} 个文件`).join('\n');

  return [
    `项目采用模块化架构，共 ${Object.keys(byDir).length} 个模块：`,
    '',
    desc,
    '',
    '各模块通过明确的接口相互调用，保持低耦合高内聚的设计原则。',
  ].join('\n');
}

main().catch(err => {
  console.error('❌ 错误:', err.message);
  process.exit(1);
});
