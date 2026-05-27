/**
 * 用户服务模块
 * 负责用户注册、登录、信息管理等功能
 */

export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: Date;
}

export interface QueryOptions {
  limit: number;
  offset: number;
  sortBy?: string;
}

/**
 * @description 从数据库中获取用户信息
 * @param userId 用户唯一标识符
 * @returns 用户对象或 null
 */
export async function getUserInfo(userId: string): Promise<User | null> {
  // 模拟数据库查询
  return {
    id: userId,
    username: 'demo',
    email: 'demo@example.com',
    createdAt: new Date(),
  };
}

/**
 * @description 创建新用户账号
 * @param username 用户名（3-20个字符）
 * @param email 邮箱地址
 * @param password 加密后的密码
 * @returns 新创建的用户对象
 */
export async function createUser(
  username: string,
  email: string,
  password: string
): Promise<User> {
  // 参数验证
  if (username.length < 3 || username.length > 20) {
    throw new Error('用户名长度必须在3-20个字符之间');
  }

  return {
    id: `user_${Date.now()}`,
    username,
    email,
    createdAt: new Date(),
  };
}

/**
 * @description 根据搜索条件查询用户列表
 * @param keyword 搜索关键词
 * @param options 查询配置选项
 * @returns 用户列表
 */
export async function searchUsers(
  keyword: string,
  options: QueryOptions = { limit: 10, offset: 0 }
): Promise<User[]> {
  console.log(`搜索用户: ${keyword}, 分页: ${options.offset}-${options.limit}`);
  return [];
}

/**
 * @description 更新用户信息
 * @param userId 用户ID
 * @param updates 要更新的字段
 * @returns 更新后的用户对象
 */
export async function updateUser(
  userId: string,
  updates: Partial<User>
): Promise<User> {
  const current = await getUserInfo(userId);
  if (!current) throw new Error('用户不存在');
  return { ...current, ...updates };
}

/**
 * @description 删除用户账号
 * @param userId 用户ID
 * @returns 是否删除成功
 */
export async function deleteUser(userId: string): Promise<boolean> {
  const user = await getUserInfo(userId);
  if (!user) return false;
  console.log(`用户 ${userId} 已删除`);
  return true;
}
