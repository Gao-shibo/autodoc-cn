/**
 * AutoDoc CN - Markdown 文档生成器
 * 将解析结果输出为漂亮的中文 Markdown 文档
 */

import * as fs from 'fs';
import * as path from 'path';
import { ProjectDocs, ParsedFile, ParsedFunction, ParsedClass } from './types';

export class DocGenerator {
  private docs: ProjectDocs;

  constructor(docs: ProjectDocs) {
    this.docs = docs;
  }

  /** 生成完整文档并写入文件 */
  generate(outputDir: string): string[] {
    const written: string[] = [];

    // 确保输出目录存在
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // 生成首页 README
    const readmePath = path.join(outputDir, 'README.md');
    fs.writeFileSync(readmePath, this.generateIndex(), 'utf-8');
    written.push(readmePath);

    // 生成每个文件的文档
    for (const file of this.docs.files) {
      const fileDocPath = path.join(outputDir, this.getDocFileName(file));
      const fileDir = path.dirname(fileDocPath);
      if (!fs.existsSync(fileDir)) {
        fs.mkdirSync(fileDir, { recursive: true });
      }
      fs.writeFileSync(fileDocPath, this.generateFileDoc(file), 'utf-8');
      written.push(fileDocPath);
    }

    // 生成架构概览
    if (this.docs.files.length > 3) {
      const archPath = path.join(outputDir, '架构说明.md');
      fs.writeFileSync(archPath, this.generateArchitecture(), 'utf-8');
      written.push(archPath);
    }

    return written;
  }

  /** 生成文档首页 */
  private generateIndex(): string {
    const lines: string[] = [
      `# ${this.docs.projectName} - API 文档`,
      '',
      `> 📅 生成时间：${this.docs.generatedAt}`,
      `> 🤖 由 [AutoDoc CN](https://github.com/autodoc-cn/autodoc-cn) 自动生成`,
      '',
      '---',
      '',
      '## 📖 项目概述',
      '',
      this.docs.overview,
      '',
      '## 🏗️ 项目架构',
      '',
      this.docs.architecture,
      '',
      '## 📁 文件索引',
      '',
    ];

    // 按语言分组
    const byLanguage: Record<string, ParsedFile[]> = {};
    for (const file of this.docs.files) {
      if (!byLanguage[file.language]) byLanguage[file.language] = [];
      byLanguage[file.language].push(file);
    }

    for (const [lang, files] of Object.entries(byLanguage)) {
      lines.push(`### ${lang}`);
      lines.push('');
      lines.push('| 文件 | 说明 | 函数 | 类 |');
      lines.push('|------|------|------|-----|');
      for (const file of files) {
        const docPath = this.getDocFileName(file);
        lines.push(
          `| [\`${file.relativePath}\`](${docPath}) | ${file.description} | ${file.functions.length} | ${file.classes.length} |`
        );
      }
      lines.push('');
    }

    lines.push('---');
    lines.push('');
    lines.push('## 🚀 快速开始');
    lines.push('');
    lines.push('```bash');
    lines.push('# 安装 AutoDoc CN');
    lines.push('npm install -g autodoc-cn');
    lines.push('');
    lines.push('# 在项目根目录运行');
    lines.push('autodoc');
    lines.push('');
    lines.push('# 指定输出目录');
    lines.push('autodoc --output ./docs/api');
    lines.push('```');
    lines.push('');
    lines.push('---');
    lines.push('');
    lines.push(`*文档由 AutoDoc CN 自动生成 | ${this.docs.generatedAt}*`);

    return lines.join('\n');
  }

  /** 生成单文件文档 */
  private generateFileDoc(file: ParsedFile): string {
    const lines: string[] = [
      `# \`${file.relativePath}\``,
      '',
      `> **语言：** ${file.language} | **路径：** \`${file.relativePath}\``,
      '',
      file.description ? `## 📝 文件概述\n\n${file.description}\n` : '',
    ];

    // 导入
    if (file.imports.length > 0) {
      lines.push('## 📦 依赖导入');
      lines.push('');
      lines.push('```' + this.getLanguageLabel(file.language));
      for (const imp of file.imports.slice(0, 10)) {
        lines.push(imp);
      }
      if (file.imports.length > 10) {
        lines.push(`// ... 还有 ${file.imports.length - 10} 个导入`);
      }
      lines.push('```');
      lines.push('');
    }

    // 导出
    if (file.exports.length > 0) {
      lines.push('## 📤 对外导出');
      lines.push('');
      for (const exp of file.exports) {
        lines.push(`- \`${exp}\``);
      }
      lines.push('');
    }

    // 类
    if (file.classes.length > 0) {
      for (const cls of file.classes) {
        lines.push(...this.generateClassSection(cls));
      }
    }

    // 函数
    if (file.functions.length > 0) {
      lines.push('## ⚡ 函数列表');
      lines.push('');
      for (const func of file.functions) {
        lines.push(...this.generateFunctionSection(func));
      }
    }

    lines.push('---');
    lines.push(`*返回 [文档首页](./README.md)*`);

    return lines.join('\n');
  }

  /** 生成类的文档段落 */
  private generateClassSection(cls: ParsedClass): string[] {
    const lines: string[] = [
      `## 🏛️ 类：\`${cls.name}\``,
      '',
      cls.description ? `> ${cls.description}\n` : '',
    ];

    if (cls.extends) {
      lines.push(`- **继承自：** \`${cls.extends}\``);
    }
    if (cls.implements && cls.implements.length > 0) {
      lines.push(`- **实现接口：** ${cls.implements.map(i => `\`${i}\``).join('、')}`);
    }
    lines.push('');
    lines.push(`**所在行：** ${cls.lineNumber}`);
    lines.push('');

    if (cls.properties.length > 0) {
      lines.push('### 属性');
      lines.push('');
      lines.push('| 属性 | 类型 | 可见性 | 说明 |');
      lines.push('|------|------|--------|------|');
      for (const prop of cls.properties) {
        lines.push(`| \`${prop.name}\` | \`${prop.type}\` | ${prop.visibility} | ${prop.description} |`);
      }
      lines.push('');
    }

    if (cls.methods.length > 0) {
      lines.push('### 方法');
      lines.push('');
      for (const method of cls.methods) {
        lines.push(`#### \`${method.name}()\``);
        lines.push('');
        if (method.description) lines.push(`${method.description}\n`);
        if (method.params.length > 0) {
          lines.push('| 参数 | 类型 | 必填 | 说明 |');
          lines.push('|------|------|------|------|');
          for (const p of method.params) {
            lines.push(`| \`${p.name}\` | \`${p.type}\` | ${p.required ? '✅' : '❌'} | ${p.description} |`);
          }
          lines.push('');
        }
        if (method.returnType !== 'void') {
          lines.push(`**返回值：** \`${method.returnType}\` - ${method.returnDescription}\n`);
        }
        if (method.examples.length > 0) {
          lines.push('```typescript');
          for (const ex of method.examples) {
            lines.push(ex);
          }
          lines.push('```');
          lines.push('');
        }
      }
    }

    return lines;
  }

  /** 生成函数的文档段落 */
  private generateFunctionSection(func: ParsedFunction): string[] {
    const lines: string[] = [
      `### \`${func.name}()\``,
      '',
      func.description ? `> ${func.description}\n` : '',
      `**所在行：** ${func.lineNumber}`,
      '',
    ];

    if (func.params.length > 0) {
      lines.push('#### 参数');
      lines.push('');
      lines.push('| 参数 | 类型 | 必填 | 默认值 | 说明 |');
      lines.push('|------|------|------|--------|------|');
      for (const p of func.params) {
        lines.push(
          `| \`${p.name}\` | \`${p.type}\` | ${p.required ? '✅' : '❌'} | ${p.defaultValue || '-'} | ${p.description} |`
        );
      }
      lines.push('');
    }

    lines.push(`#### 返回值`);
    lines.push('');
    lines.push(`**类型：** \`${func.returnType}\``);
    if (func.returnDescription) {
      lines.push(`**说明：** ${func.returnDescription}`);
    }
    lines.push('');

    if (func.examples.length > 0) {
      lines.push('#### 使用示例');
      lines.push('');
      lines.push('```typescript');
      for (const ex of func.examples) {
        lines.push(`// ${func.description}`);
        lines.push(ex);
      }
      lines.push('```');
      lines.push('');
    }

    lines.push('---');
    lines.push('');

    return lines;
  }

  /** 生成架构概览 */
  private generateArchitecture(): string {
    const lines: string[] = [
      '# 🏗️ 项目架构说明',
      '',
      `> 生成时间：${this.docs.generatedAt}`,
      '',
      '## 架构概览',
      '',
      this.docs.architecture,
      '',
      '## 📂 目录结构',
      '',
      '```',
    ];

    // 构建目录树
    const dirTree = this.buildDirTree();
    for (const entry of dirTree) {
      lines.push(entry);
    }

    lines.push('```');
    lines.push('');

    // 依赖关系图
    lines.push('## 🔗 模块依赖关系');
    lines.push('');
    lines.push('```mermaid');
    lines.push('graph TD');
    for (const file of this.docs.files) {
      const moduleName = file.relativePath.replace(/\.[^.]+$/, '').replace(/[/\\]/g, '_');
      lines.push(`    ${moduleName}["${file.relativePath}"]`);
    }
    lines.push('```');
    lines.push('');
    lines.push('*返回 [文档首页](./README.md)*');

    return lines.join('\n');
  }

  private buildDirTree(): string[] {
    const dirs = new Set<string>();
    for (const file of this.docs.files) {
      const dir = path.dirname(file.relativePath);
      if (dir !== '.') {
        const parts = dir.split(path.sep);
        for (let i = 0; i < parts.length; i++) {
          dirs.add(parts.slice(0, i + 1).join(path.sep));
        }
      }
    }

    const sorted = Array.from(dirs).sort();
    const tree: string[] = [this.docs.projectName + '/'];

    for (const file of this.docs.files.sort((a, b) => a.relativePath.localeCompare(b.relativePath))) {
      const indent = '  ' + '  '.repeat(file.relativePath.split(path.sep).length - 1);
      tree.push(`${indent}├── ${path.basename(file.relativePath)}`);
    }

    return tree;
  }

  private getDocFileName(file: ParsedFile): string {
    const baseName = path.basename(file.relativePath, path.extname(file.relativePath));
    const dir = path.dirname(file.relativePath);
    return path.join(dir, `${baseName}.md`);
  }

  private getLanguageLabel(language: string): string {
    const map: Record<string, string> = {
      TypeScript: 'typescript',
      'TypeScript React': 'tsx',
      JavaScript: 'javascript',
      'JavaScript React': 'jsx',
      Python: 'python',
      Vue: 'vue',
      Go: 'go',
      Rust: 'rust',
    };
    return map[language] || '';
  }
}
