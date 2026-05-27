# `userService.ts`

> **语言：** TypeScript | **路径：** `userService.ts`

## 📝 文件概述

TypeScript 文件，包含 2 个函数、导出 2 个模块

## 📤 对外导出

- `export interface User`
- `export interface QueryOptions`

## ⚡ 函数列表

### `getUserInfo()`

> 从数据库中获取用户信息

**所在行：** 24

#### 参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `userId` | `string` | ✅ | - | 参数 userId |

#### 返回值

**类型：** `Promise<User`
**说明：** 用户对象或 null

#### 使用示例

```typescript
// 从数据库中获取用户信息
const result = getUserInfo("userId")
```

---

### `deleteUser()`

> 删除用户账号

**所在行：** 93

#### 参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `userId` | `string` | ✅ | - | 参数 userId |

#### 返回值

**类型：** `Promise<boolean>`
**说明：** 是否删除成功

#### 使用示例

```typescript
// 删除用户账号
const result = deleteUser("userId")
```

---

---
*返回 [文档首页](./README.md)*