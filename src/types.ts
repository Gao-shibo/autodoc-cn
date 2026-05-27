/**
 * AutoDoc CN - 核心类型定义
 * AI 驱动的中文代码文档生成器
 */

export interface DocConfig {
  /** 源代码根目录 */
  sourceRoot: string;
  /** 输出目录 */
  outputDir: string;
  /** 项目名称 */
  projectName: string;
  /** 文档语言 */
  language: 'zh-CN' | 'en';
  /** 要排除的文件/目录模式 */
  exclude: string[];
  /** 文件扩展名过滤 */
  extensions: string[];
  /** 是否生成架构图 */
  generateArchitecture: boolean;
}

export interface ParsedFunction {
  name: string;
  description: string;
  params: FunctionParam[];
  returnType: string;
  returnDescription: string;
  examples: string[];
  lineNumber: number;
}

export interface FunctionParam {
  name: string;
  type: string;
  description: string;
  required: boolean;
  defaultValue?: string;
}

export interface ParsedClass {
  name: string;
  description: string;
  methods: ParsedFunction[];
  properties: ClassProperty[];
  extends?: string;
  implements?: string[];
  lineNumber: number;
}

export interface ClassProperty {
  name: string;
  type: string;
  description: string;
  visibility: 'public' | 'private' | 'protected';
}

export interface ParsedFile {
  path: string;
  relativePath: string;
  language: string;
  imports: string[];
  exports: string[];
  functions: ParsedFunction[];
  classes: ParsedClass[];
  description: string;
}

export interface ProjectDocs {
  projectName: string;
  overview: string;
  architecture: string;
  files: ParsedFile[];
  generatedAt: string;
}
