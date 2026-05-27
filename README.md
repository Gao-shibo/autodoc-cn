# 🦞 AutoDoc CN

> AI 驱动的中文代码文档生成器 | 让 AI 帮你写代码文档

[![npm version](https://img.shields.io/npm/v/autodoc-cn.svg)](https://www.npmjs.com/package/autodoc-cn)
[![license](https://img.shields.io/npm/l/autodoc-cn.svg)](LICENSE)
[![stars](https://img.shields.io/github/stars/autodoc-cn/autodoc-cn)](https://github.com/autodoc-cn/autodoc-cn)

**告别手写文档。** AutoDoc CN 自动扫描你的代码库，智能生成完整的中文 API 文档——函数签名、参数说明、类结构、使用示例，一应俱全。

## ✨ 为什么用 AutoDoc CN？

| | 传统方式 | AutoDoc CN |
|---|---|---|
| 写文档时间 | 😰 几小时到几天 | 🚀 几秒钟 |
| 文档质量 | 😅 看心情 | 🎯 稳定、统一 |
| 中文支持 | 😞 大多数工具不支持 | ✅ 原生中文 |
| 与代码同步 | 💀 永远过期 | ✅ 每次生成都是最新的 |
| AI 工具集成 | ❌ | ✅ Cursor / Claude Code |

## 🎬 效果预览

**源码：**
```typescript
/**
 * @description 从数据库中获取用户信息
 * @param userId 用户唯一标识符
 * @param options 查询配置选项
 * @returns 用户对象或 null
 */
export async function getUserInfo(
  userId: string,
  options?: QueryOptions
): Promise<User | null> {
  // ...
}
```

**自动生成的文档：**

> ### `getUserInfo()`
> 
> 从数据库中获取用户信息
>
> | 参数 | 类型 | 必填 | 说明 |
> |------|------|------|------|
> | `userId` | `string` | ✅ | 用户唯一标识符 |
> | `options` | `QueryOptions` | ❌ | 查询配置选项 |
>
> **返回值：** `Promise<User | null>`
> 
> ```typescript
> const user = await getUserInfo("12345")
> ```

## 🚀 快速开始

```bash
# 全局安装
npm install -g autodoc-cn

# 在项目根目录运行
autodoc

# 查看生成的文档
open docs/README.md
```

### 高级用法

```bash
# 指定源码目录和输出
autodoc -i ./src -o ./docs/api

# 排除测试文件
autodoc -e test,fixtures,__tests__

# 只解析 TypeScript 文件
autodoc --extensions .ts,.tsx

# 自定义项目名
autodoc -n "我的项目"
```

## 🛠️ 与 AI 编码工具集成

### Cursor

在 `.cursorrules` 中添加：

```
使用 autodoc-cn 为所有新代码自动生成中文文档。
运行命令: autodoc -i ./src -o ./docs
```

### Claude Code

```bash
# 在 Claude Code 中作为技能使用
claude --skill autodoc "为 src/ 目录生成中文 API 文档"
```

## 📦 支持的语言

- ✅ TypeScript / JavaScript
- ✅ Python
- ✅ Vue SFC
- ✅ Go
- ✅ Rust
- 🔜 Java（开发中）
- 🔜 C#（开发中）

## 🏗️ 工作原理

```
源代码 → 智能解析器 → 结构提取 → 中文翻译 → Markdown 文档
   │         │            │            │            │
   │   识别函数/类  提取参数/类型  智能命名翻译  漂亮的文档输出
   │   依赖/导出     返回值/示例    驼峰→中文    
```

## 🤝 赞助与支持

AutoDoc CN 完全开源免费。如果你觉得有用，请：

- ⭐ **Star** 这个项目
- 💰 [GitHub Sponsors](https://github.com/sponsors/autodoc-cn) 赞助一杯咖啡
- 🛠️ **企业版**：需要私有部署、定制化功能？请联系我们

### 赞助者

<!-- sponsors --><!-- sponsors -->

## 📄 许可证

MIT © AutoDoc CN

---

<p align="center">
  <b>用 AutoDoc CN，把写文档的时间省下来写更多代码。</b><br>
  Made with 🦞 by Chinese developers, for Chinese developers.
</p>
