// 用户类型
export interface User {
  id: string;
  email: string;
  username: string;
  avatar?: string;
  balance: number; // 可提现余额
  totalEarned: number; // 累计收入
  createdAt: Date;
  updatedAt: Date;
}

// 内容托管时间类型
export type HostingDuration = 1 | 3 | 6 | 12; // 月

// 佣金比例
export const COMMISSION_RATES: Record<HostingDuration, number> = {
  1: 0.02,  // 2%
  3: 0.05,  // 5%
  6: 0.08,  // 8%
  12: 0.10, // 10%
};

// 内容状态
export type ContentStatus = 'active' | 'sold_out' | 'expired' | 'disabled';

// 内容类型
export interface Content {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar?: string;
  title: string;
  description: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  price: number; // 价格（元）
  originalPrice: number; // 原始价格（用于计算佣金后价格）
  hostingMonths: HostingDuration;
  totalCopies: number; // 总份数
  soldCopies: number; // 已售份数
  status: ContentStatus;
  accessKey: string; // 访问密钥
  allowedIPs: string[]; // 允许的IP列表
  createdAt: Date;
  expiresAt: Date;
  downloads: number; // 总下载次数
}

// 订单状态
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'refunded';

// 支付方式
export type PaymentMethod = 'alipay' | 'wechat';

// 订单类型
export interface Order {
  id: string;
  contentId: string;
  contentTitle: string;
  buyerId: string;
  buyerEmail: string;
  sellerId: string;
  price: number; // 实际支付价格
  commission: number; // 平台佣金
  sellerIncome: number; // 卖家实际收入
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  accessKey: string; // 购买后获得的密钥
  buyerIP: string;
  createdAt: Date;
  paidAt?: Date;
}

// 购买记录（用于买家查看）
export interface PurchaseRecord {
  id: string;
  orderId: string;
  contentId: string;
  contentTitle: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  price: number;
  accessKey: string;
  buyerIP: string;
  downloadCount: number;
  lastDownloadAt?: Date;
  purchasedAt: Date;
  expiresAt: Date;
  buyerId?: string;
}

// 销售记录（用于卖家查看）
export interface SaleRecord {
  id: string;
  orderId: string;
  contentId: string;
  contentTitle: string;
  buyerEmail: string;
  price: number;
  commission: number;
  netIncome: number;
  soldAt: Date;
  sellerId?: string;
}

// 上传内容请求
export interface UploadContentRequest {
  title: string;
  description: string;
  file: File;
  price: number;
  hostingMonths: HostingDuration;
  totalCopies: number;
}

// 创建订单请求
export interface CreateOrderRequest {
  contentId: string;
  paymentMethod: PaymentMethod;
}

// 支付请求
export interface PaymentRequest {
  orderId: string;
  paymentMethod: PaymentMethod;
}

// 验证访问请求
export interface VerifyAccessRequest {
  contentId: string;
  accessKey: string;
}

// API响应类型
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// 统计数据
export interface DashboardStats {
  totalContents: number;
  activeContents: number;
  soldContents: number;
  totalSales: number;
  totalIncome: number;
  pendingWithdrawal: number;
}

// 内容筛选
export interface ContentFilters {
  minPrice?: number;
  maxPrice?: number;
  category?: string;
  sortBy: 'newest' | 'price_asc' | 'price_desc' | 'popular';
}
