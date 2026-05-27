# `database.py`

> **语言：** Python | **路径：** `database.py`

## 📝 文件概述

Python 文件，包含 2 个函数、2 个类

## 📦 依赖导入

```python
from typing import Optional, List, Dict, Any
from dataclasses import dataclass
```

## 🏛️ 类：`DatabaseConfig`

> DatabaseConfig 类


**所在行：** 11

## 🏛️ 类：`DatabaseConnection`

> DatabaseConnection 类


**所在行：** 22

## ⚡ 函数列表

### `create_connection_pool()`

> 创建_connection_pool

**所在行：** 52

#### 参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `config` | `DatabaseConfig` | ✅ | - | 配置对象 |
| `pool_size` | `int` | ❌ | - | 参数 pool_size |

#### 返回值

**类型：** `DatabaseConnection`

---

### `close_all_connections()`

> closeallconnections

**所在行：** 58

#### 参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `connections` | `List[DatabaseConnection]` | ✅ | - | 参数 connections |

#### 返回值

**类型：** `None`

---

---
*返回 [文档首页](./README.md)*