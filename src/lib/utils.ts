import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { COMMISSION_RATES, type HostingDuration } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 计算佣金
export function calculateCommission(price: number, hostingMonths: HostingDuration): number {
  const rate = COMMISSION_RATES[hostingMonths];
  return Math.round(price * rate * 100) / 100;
}

// 计算卖家实际收入
export function calculateSellerIncome(price: number, hostingMonths: HostingDuration): number {
  const commission = calculateCommission(price, hostingMonths);
  return Math.round((price - commission) * 100) / 100;
}

// 格式化价格
export function formatPrice(price: number): string {
  return `¥${price.toFixed(2)}`;
}

// 格式化文件大小
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 格式化日期
export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

// 格式化日期时间
export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// 生成随机密钥
export function generateAccessKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// 生成订单号
export function generateOrderId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD${timestamp}${random}`;
}

// 获取佣金比例显示文本
export function getCommissionRateText(hostingMonths: HostingDuration): string {
  const rate = COMMISSION_RATES[hostingMonths];
  return `${(rate * 100).toFixed(0)}%`;
}

// 获取托管时间文本
export function getHostingDurationText(months: HostingDuration): string {
  return `${months}个月`;
}

// 获取状态文本
export function getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    active: '销售中',
    sold_out: '已售罄',
    expired: '已过期',
    disabled: '已下架',
    pending: '待支付',
    paid: '已支付',
    failed: '支付失败',
    refunded: '已退款',
  };
  return statusMap[status] || status;
}

// 获取状态颜色
export function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    sold_out: 'bg-gray-100 text-gray-800',
    expired: 'bg-red-100 text-red-800',
    disabled: 'bg-gray-100 text-gray-800',
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    refunded: 'bg-blue-100 text-blue-800',
  };
  return colorMap[status] || 'bg-gray-100 text-gray-800';
}

// 复制到剪贴板
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('复制失败:', err);
    return false;
  }
}

// 获取文件图标
export function getFileIcon(fileType: string): string {
  if (fileType.includes('image')) return 'image';
  if (fileType.includes('video')) return 'video';
  if (fileType.includes('audio')) return 'audio';
  if (fileType.includes('pdf')) return 'pdf';
  if (fileType.includes('zip') || fileType.includes('rar') || fileType.includes('7z')) return 'archive';
  if (fileType.includes('doc') || fileType.includes('word')) return 'document';
  if (fileType.includes('xls') || fileType.includes('excel') || fileType.includes('sheet')) return 'spreadsheet';
  if (fileType.includes('ppt') || fileType.includes('presentation')) return 'presentation';
  return 'file';
}

// 截断文本
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

// 计算剩余天数
export function getRemainingDays(expiresAt: Date | string): number {
  const now = new Date();
  const exp = new Date(expiresAt);
  const diff = exp.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

// 计算进度百分比
export function getProgressPercent(sold: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((sold / total) * 100);
}
