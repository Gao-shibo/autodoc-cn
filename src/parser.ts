/**
 * AutoDoc CN - 代码解析器
 * 智能解析源代码结构，支持 TS/JS/Python
 */

import * as fs from 'fs';
import * as path from 'path';
import { DocConfig, ParsedFile, ParsedFunction, ParsedClass, FunctionParam, ClassProperty } from './types';

export class CodeParser {
  private config: DocConfig;

  constructor(config: DocConfig) {
    this.config = config;
  }

  /** 扫描项目目录，返回所有需要解析的文件 */
  scanFiles(): string[] {
    const files: string[] = [];
    this.walkDir(this.config.sourceRoot, files);
    return files.filter(f => this.shouldInclude(f));
  }

  private walkDir(dir: string, files: string[]): void {
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (!this.isExcluded(entry.name)) {
            this.walkDir(fullPath, files);
          }
        } else if (entry.isFile()) {
          files.push(fullPath);
        }
      }
    } catch {
      // 跳过无法读取的目录
    }
  }

  private isExcluded(name: string): boolean {
    const excludes = ['node_modules', '.git', 'dist', 'build', '.next', '__pycache__', '.venv', ...this.config.exclude];
    return excludes.includes(name) || name.startsWith('.');
  }

  private shouldInclude(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    return this.config.extensions.includes(ext);
  }

  /** 解析单个文件 */
  parseFile(filePath: string): ParsedFile {
    const content = fs.readFileSync(filePath, 'utf-8');
    const ext = path.extname(filePath).toLowerCase();
    const lines = content.split('\n');

    const languageMap: Record<string, string> = {
      '.ts': 'TypeScript',
      '.tsx': 'TypeScript React',
      '.js': 'JavaScript',
      '.jsx': 'JavaScript React',
      '.py': 'Python',
      '.vue': 'Vue',
      '.go': 'Go',
      '.rs': 'Rust',
    };

    const result: ParsedFile = {
      path: filePath,
      relativePath: path.relative(this.config.sourceRoot, filePath),
      language: languageMap[ext] || ext.replace('.', ''),
      imports: [],
      exports: [],
      functions: [],
      classes: [],
      description: '',
    };

    switch (ext) {
      case '.ts':
      case '.tsx':
      case '.js':
      case '.jsx':
        this.parseJavaScriptLike(content, lines, result);
        break;
      case '.py':
        this.parsePython(content, lines, result);
        break;
    }

    // 生成文件描述
    result.description = this.generateFileDescription(result);

    return result;
  }

  /** 解析 JS/TS 类文件 */
  private parseJavaScriptLike(content: string, lines: string[], file: ParsedFile): void {
    // 提取 imports
    const importRegex = /^import\s+.+$/gm;
    const imports = content.match(importRegex);
    if (imports) file.imports = imports.map(i => i.trim());

    // 提取 exports
    const exportRegex = /^export\s+(const|function|class|default|interface|type|enum)\s+(\w+)/gm;
    let match;
    while ((match = exportRegex.exec(content)) !== null) {
      file.exports.push(match[0].trim());
    }

    // 解析 JSDoc 注释 + 函数
    this.extractJSDocFunctions(lines, file);

    // 解析类
    this.extractClasses(lines, content, file);
  }

  private extractJSDocFunctions(lines: string[], file: ParsedFile): void {
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      // 检测函数定义
      const funcMatch = line.match(
        /^(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\(([^)]*)\)\s*(?::\s*(\S+))?\s*{?/
      );
      // 检测箭头函数/const 函数
      const constFuncMatch = line.match(
        /^(?:export\s+)?(?:const|let|var)\s+(\w+)\s*[:=]\s*(?:async\s*)?\(([^)]*)\)\s*(?::\s*(\S+))?\s*=>/
      );

      const match = funcMatch || constFuncMatch;
      if (match) {
        const name = match[1];
        const paramsStr = match[2];
        const returnType = match[3] || 'void';

        // 向上查找 JSDoc
        let description = '';
        let paramDescs: Record<string, string> = {};
        let returnDesc = '';
        for (let j = i - 1; j >= 0 && j >= i - 10; j--) {
          const commentLine = lines[j].trim();
          if (commentLine === '*/' || commentLine.startsWith('*')) {
            const descMatch = commentLine.match(/^\*\s*@description\s+(.+)/);
            const paramMatch = commentLine.match(/^\*\s*@param\s+\{?\w*\}?\s+(\w+)\s*-?\s*(.+)/);
            const returnMatch = commentLine.match(/^\*\s*@returns?\s+\{?\w*\}?\s*-?\s*(.+)/);
            const generalMatch = commentLine.match(/^\*\s+(?!@)(.+)/);

            if (descMatch && !description) description = descMatch[1];
            if (paramMatch) paramDescs[paramMatch[1]] = paramMatch[2];
            if (returnMatch) returnDesc = returnMatch[1];
            if (!description && !descMatch && !paramMatch && !returnMatch && generalMatch) {
              description = generalMatch[1];
            }
          } else if (commentLine.startsWith('/**')) {
            // JSDoc 开始
          } else {
            break;
          }
        }

        // 解析参数
        const params: FunctionParam[] = paramsStr
          .split(',')
          .filter(p => p.trim())
          .map(p => {
            const parts = p.trim().split(/[:=]/);
            const paramName = parts[0].trim();
            const paramType = parts[1]?.trim() || 'any';
            const hasDefault = p.includes('=');
            return {
              name: paramName,
              type: paramType,
              description: paramDescs[paramName] || this.generateParamDesc(paramName),
              required: !hasDefault,
              defaultValue: hasDefault ? parts[2]?.trim() : undefined,
            };
          });

        file.functions.push({
          name,
          description: description || this.generateFuncDesc(name),
          params,
          returnType,
          returnDescription: returnDesc || this.generateReturnDesc(name, returnType),
          examples: [this.generateExample(name, params, returnType)],
          lineNumber: i + 1,
        });
      }
      i++;
    }
  }

  private extractClasses(lines: string[], content: string, file: ParsedFile): void {
    const classRegex = /^(?:export\s+)?class\s+(\w+)(?:\s+extends\s+(\w+))?(?:\s+implements\s+(.+))?\s*{/gm;
    let match;
    while ((match = classRegex.exec(content)) !== null) {
      const className = match[1];
      const extendsClass = match[2];
      const implementsStr = match[3];
      const classStartLine = content.substring(0, match.index).split('\n').length;

      const cls: ParsedClass = {
        name: className,
        description: this.generateClassDesc(className),
        methods: [],
        properties: [],
        extends: extendsClass,
        implements: implementsStr ? implementsStr.split(',').map(s => s.trim()) : undefined,
        lineNumber: classStartLine,
      };

      // 查找类成员
      const methodRegex = /(?:public|private|protected)?\s*(?:static\s+)?(?:async\s+)?(\w+)\s*\(([^)]*)\)\s*(?::\s*(\S+))?\s*{/g;
      const classContent = this.extractClassBody(content, match.index!);
      
      let mMethod;
      while ((mMethod = methodRegex.exec(classContent)) !== null) {
        if (['if', 'while', 'for', 'switch', 'catch'].includes(mMethod[1])) continue;
        cls.methods.push({
          name: mMethod[1],
          description: this.generateFuncDesc(mMethod[1]),
          params: [],
          returnType: mMethod[3] || 'void',
          returnDescription: '',
          examples: [],
          lineNumber: 0,
        });
      }

      file.classes.push(cls);
    }
  }

  private extractClassBody(content: string, startIndex: number): string {
    let braceCount = 0;
    let inBody = false;
    let endIndex = startIndex;
    for (let i = startIndex; i < content.length; i++) {
      if (content[i] === '{') {
        braceCount++;
        inBody = true;
      } else if (content[i] === '}') {
        braceCount--;
        if (inBody && braceCount === 0) {
          endIndex = i;
          break;
        }
      }
    }
    return content.substring(startIndex, endIndex);
  }

  /** 解析 Python 文件 */
  private parsePython(content: string, lines: string[], file: ParsedFile): void {
    // imports
    const importRegex = /^(?:from\s+\S+\s+)?import\s+.+$/gm;
    const imports = content.match(importRegex);
    if (imports) file.imports = imports.map(i => i.trim());

    // 函数
    const funcRegex = /^def\s+(\w+)\s*\(([^)]*)\)\s*(?:->\s*(\S+))?\s*:/gm;
    let match;
    while ((match = funcRegex.exec(content)) !== null) {
      const params: FunctionParam[] = match[2]
        .split(',')
        .filter(p => p.trim() && p.trim() !== 'self' && p.trim() !== 'cls')
        .map(p => {
          const parts = p.trim().split(':');
          const name = parts[0].trim();
          const type = parts[1]?.split('=')[0]?.trim() || 'Any';
          return { name, type, description: this.generateParamDesc(name), required: !p.includes('=') };
        });

      file.functions.push({
        name: match[1],
        description: this.generateFuncDesc(match[1], 'python'),
        params,
        returnType: match[3] || 'None',
        returnDescription: '',
        examples: [],
        lineNumber: content.substring(0, match.index).split('\n').length,
      });
    }

    // 类
    const classRegex = /^class\s+(\w+)(?:\(([^)]*)\))?\s*:/gm;
    while ((match = classRegex.exec(content)) !== null) {
      file.classes.push({
        name: match[1],
        description: this.generateClassDesc(match[1]),
        methods: [],
        properties: [],
        extends: match[2] || undefined,
        lineNumber: content.substring(0, match.index).split('\n').length,
      });
    }
  }

  // === 智能描述生成 ===

  private generateFileDescription(file: ParsedFile): string {
    const parts: string[] = [];
    if (file.functions.length > 0) {
      parts.push(`包含 ${file.functions.length} 个函数`);
    }
    if (file.classes.length > 0) {
      parts.push(`${file.classes.length} 个类`);
    }
    if (file.exports.length > 0) {
      parts.push(`导出 ${file.exports.length} 个模块`);
    }
    return parts.length > 0
      ? `${file.language} 文件，${parts.join('、')}`
      : `${file.language} 源代码文件`;
  }

  private generateFuncDesc(name: string, lang?: string): string {
    // 基于函数名生成中文描述
    const patterns: Record<string, string> = {
      'get': '获取',
      'set': '设置',
      'create': '创建',
      'delete': '删除',
      'remove': '移除',
      'update': '更新',
      'fetch': '获取',
      'init': '初始化',
      'handle': '处理',
      'process': '处理',
      'validate': '验证',
      'parse': '解析',
      'format': '格式化',
      'render': '渲染',
      'build': '构建',
      'load': '加载',
      'save': '保存',
      'export': '导出',
      'import': '导入',
      'convert': '转换',
      'calculate': '计算',
      'generate': '生成',
      'check': '检查',
      'find': '查找',
      'search': '搜索',
      'sort': '排序',
      'filter': '过滤',
      'map': '映射',
      'reduce': '聚合',
      'send': '发送',
      'receive': '接收',
      'connect': '连接',
      'disconnect': '断开',
      'start': '启动',
      'stop': '停止',
      'run': '运行',
      'main': '主函数',
    };

    for (const [key, value] of Object.entries(patterns)) {
      if (name.toLowerCase().startsWith(key)) {
        const rest = name.slice(key.length);
        if (rest.length === 0) return value;
        const camelWords = rest.replace(/([A-Z])/g, '$1').replace(/([a-z])([A-Z])/g, '$1 $2');
        return `${value}${camelWords}`;
      }
    }

    // 驼峰转中文
    const words = name.replace(/([a-z])([A-Z])/g, '$1 $2').split(/[\s_]+/);
    if (words.length >= 2) {
      return words.join('');
    }

    return `${name} 函数`;
  }

  private generateParamDesc(name: string): string {
    const patterns: Record<string, string> = {
      'id': '唯一标识符',
      'name': '名称',
      'title': '标题',
      'url': '链接地址',
      'path': '文件路径',
      'data': '数据对象',
      'options': '配置选项',
      'config': '配置对象',
      'callback': '回调函数',
      'fn': '回调函数',
      'req': '请求对象',
      'res': '响应对象',
      'ctx': '上下文对象',
      'err': '错误对象',
      'file': '文件对象',
      'text': '文本内容',
      'content': '内容',
      'message': '消息内容',
      'msg': '消息',
      'type': '类型',
      'key': '键名',
      'value': '值',
      'index': '索引',
      'count': '数量',
      'size': '大小',
      'timeout': '超时时间（毫秒）',
      'encoding': '编码格式',
    };
    return patterns[name] || `参数 ${name}`;
  }

  private generateReturnDesc(funcName: string, returnType: string): string {
    if (returnType === 'void' || returnType === 'None') return '无返回值';
    if (returnType === 'boolean' || returnType === 'bool') return '返回布尔值';
    if (returnType === 'string' || returnType === 'str') return '返回字符串';
    if (returnType === 'number' || returnType === 'int' || returnType === 'float') return '返回数值';
    if (returnType.includes('Promise')) return '返回 Promise 对象';
    if (returnType.includes('[]') || returnType.includes('Array')) return '返回数组';
    return `返回 ${returnType} 类型`;
  }

  private generateExample(funcName: string, params: FunctionParam[], returnType: string): string {
    const args = params.map(p => {
      if (p.type === 'string' || p.type === 'str') return `"${p.name}"`;
      if (p.type === 'number' || p.type === 'int') return '0';
      if (p.type === 'boolean' || p.type === 'bool') return 'true';
      return p.name;
    }).join(', ');

    if (returnType === 'void' || returnType === 'None') {
      return `${funcName}(${args})`;
    }
    return `const result = ${funcName}(${args})`;
  }

  private generateClassDesc(name: string): string {
    const patterns: Record<string, string> = {
      'Controller': '控制器类',
      'Service': '服务类',
      'Model': '数据模型类',
      'Repository': '数据仓库类',
      'Manager': '管理器类',
      'Handler': '处理器类',
      'Factory': '工厂类',
      'Builder': '构建器类',
      'Provider': '提供者类',
      'Middleware': '中间件类',
      'Plugin': '插件类',
      'Component': '组件类',
      'Utils': '工具类',
      'Helper': '辅助类',
    };

    for (const [key, value] of Object.entries(patterns)) {
      if (name.endsWith(key)) return `${name.replace(key, '')}${value}`;
    }
    return `${name} 类`;
  }
}
