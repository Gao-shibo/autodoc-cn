/**
 * 订单处理模块
 * 负责订单的创建、支付、物流跟踪
 */

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: Date;
}

export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export enum OrderStatus {
  PENDING = 'pending',
  PAID = 'paid',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
}

export class OrderService {
  private orders: Map<string, Order> = new Map();

  /**
   * @description 创建新订单
   * @param userId 用户ID
   * @param items 订单商品列表
   * @returns 创建的订单对象
   */
  async createOrder(userId: string, items: OrderItem[]): Promise<Order> {
    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order: Order = {
      id: `order_${Date.now()}`,
      userId,
      items,
      totalAmount,
      status: OrderStatus.PENDING,
      createdAt: new Date(),
    };
    this.orders.set(order.id, order);
    return order;
  }

  /**
   * @description 计算订单总金额
   * @param items 订单商品列表
   * @returns 订单总金额
   */
  calculateTotal(items: OrderItem[]): number {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  /**
   * @description 更新订单状态
   * @param orderId 订单ID
   * @param status 新状态
   * @returns 更新后的订单
   */
  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const order = this.orders.get(orderId);
    if (!order) throw new Error('订单不存在');
    order.status = status;
    return order;
  }

  /**
   * @description 获取用户的所有订单
   * @param userId 用户ID
   * @returns 订单列表
   */
  async getUserOrders(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(o => o.userId === userId);
  }
}
