# `orderService.ts`

> **语言：** TypeScript | **路径：** `orderService.ts`

## 📝 文件概述

TypeScript 文件，1 个类、导出 4 个模块

## 📤 对外导出

- `export interface Order`
- `export interface OrderItem`
- `export enum OrderStatus`
- `export class OrderService`

## 🏛️ 类：`OrderService`

> Order服务类


**所在行：** 30

### 方法

#### `createOrder()`

创建Order

**返回值：** `Promise<Order>` - 

#### `calculateTotal()`

计算Total

**返回值：** `number` - 

#### `updateOrderStatus()`

更新Order Status

**返回值：** `Promise<Order>` - 

#### `getUserOrders()`

获取User Orders

**返回值：** `Promise<Order[]>` - 

---
*返回 [文档首页](./README.md)*