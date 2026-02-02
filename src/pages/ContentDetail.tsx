import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PaymentModal } from '@/components/PaymentModal';
import type { Content, User, Order } from '@/types';
import {
  formatPrice,
  formatFileSize,
  formatDate,
  getStatusText,
  getStatusColor,
  getHostingDurationText,
  getCommissionRateText,
  getProgressPercent,
  getFileIcon,
  getRemainingDays,
  calculateCommission,
  calculateSellerIncome,
  copyToClipboard,
} from '@/lib/utils';
import {
  File,
  Image,
  Video,
  Music,
  FileText,
  Archive,
  Table,
  Presentation,
  Calendar,
  Package,
  TrendingUp,
  Clock,
  Share2,
  ShoppingCart,
  CheckCircle,
  Copy,
  Shield,
  Lock,
} from 'lucide-react';
import { toast } from 'sonner';

interface ContentDetailProps {
  user: User | null;
  contents: Content[];
  onCreateOrder: (contentId: string) => Promise<Order | null>;
  onProcessPayment: (orderId: string, paymentMethod: 'alipay' | 'wechat') => Promise<boolean>;
  hasPurchased: (contentId: string) => boolean;
  getPurchaseAccessKey: (contentId: string) => string | undefined;
}

const fileIconMap: Record<string, React.ElementType> = {
  image: Image,
  video: Video,
  audio: Music,
  pdf: FileText,
  archive: Archive,
  document: FileText,
  spreadsheet: Table,
  presentation: Presentation,
  file: File,
};

export function ContentDetail({
  user,
  contents,
  onCreateOrder,
  onProcessPayment,
  hasPurchased,
  getPurchaseAccessKey,
}: ContentDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);

  const content = contents.find((c) => c.id === id);

  if (!content) {
    return (
      <div className="min-h-screen py-20">
        <div className="container text-center">
          <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="h-10 w-10 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">内容不存在</h1>
          <p className="text-muted-foreground mb-4">该内容可能已被删除或下架</p>
          <Button onClick={() => navigate('/market')}>返回市场</Button>
        </div>
      </div>
    );
  }

  const fileIconType = getFileIcon(content.fileType);
  const FileIcon = fileIconMap[fileIconType] || File;
  const progressPercent = getProgressPercent(content.soldCopies, content.totalCopies);
  const remainingDays = getRemainingDays(content.expiresAt);
  const isLowStock = content.totalCopies - content.soldCopies <= 5;
  const isExpiringSoon = remainingDays <= 7;
  const purchased = hasPurchased(content.id);
  const accessKey = getPurchaseAccessKey(content.id);

  const commission = calculateCommission(content.price, content.hostingMonths);
  const sellerIncome = calculateSellerIncome(content.price, content.hostingMonths);
  const commissionRate = getCommissionRateText(content.hostingMonths);

  const handleBuy = async () => {
    if (!user) {
      toast.error('请先登录', {
        description: '登录后才能购买内容',
      });
      navigate('/login');
      return;
    }

    if (purchased) {
      toast.info('您已购买此内容', {
        description: '可以在购买记录中查看',
      });
      return;
    }

    setIsCreatingOrder(true);
    const order = await onCreateOrder(content.id);
    setIsCreatingOrder(false);

    if (order) {
      setCurrentOrder(order);
      setIsPaymentModalOpen(true);
    } else {
      toast.error('创建订单失败', {
        description: '请稍后重试',
      });
    }
  };

  const handlePayment = async (paymentMethod: 'alipay' | 'wechat') => {
    if (!currentOrder) return false;
    const success = await onProcessPayment(currentOrder.id, paymentMethod);
    if (success) {
      setIsPaymentModalOpen(false);
      navigate('/purchases');
    }
    return success;
  };

  const handleShare = async () => {
    const url = window.location.href;
    const success = await copyToClipboard(url);
    if (success) {
      toast.success('链接已复制', {
        description: '可以分享给朋友了',
      });
    }
  };

  const handleCopyAccessKey = async () => {
    if (accessKey) {
      const success = await copyToClipboard(accessKey);
      if (success) {
        toast.success('访问密钥已复制');
      }
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                    <FileIcon className="h-10 w-10 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h1 className="text-2xl font-bold">{content.title}</h1>
                      <Badge variant="secondary" className={getStatusColor(content.status)}>
                        {getStatusText(content.status)}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground mt-2">{content.description}</p>
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={content.sellerAvatar}
                          alt={content.sellerName}
                          className="h-6 w-6 rounded-full"
                        />
                        <span className="text-sm">{content.sellerName}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        发布于 {formatDate(content.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details">详细信息</TabsTrigger>
                <TabsTrigger value="seller">创作者信息</TabsTrigger>
              </TabsList>
              <TabsContent value="details">
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">文件名称</p>
                        <p className="font-medium">{content.fileName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">文件大小</p>
                        <p className="font-medium">{formatFileSize(content.fileSize)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">文件类型</p>
                        <p className="font-medium">{content.fileType || '未知'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">总下载次数</p>
                        <p className="font-medium">{content.downloads} 次</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="seller">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <img
                        src={content.sellerAvatar}
                        alt={content.sellerName}
                        className="h-16 w-16 rounded-full"
                      />
                      <div>
                        <h3 className="font-semibold text-lg">{content.sellerName}</h3>
                        <p className="text-sm text-muted-foreground">内容创作者</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Purchase Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl text-blue-600">
                  {formatPrice(content.price)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Sales Progress */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">销售进度</span>
                    <span className={`font-medium ${isLowStock ? 'text-orange-600' : ''}`}>
                      {content.soldCopies}/{content.totalCopies} 份
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    还剩 {content.totalCopies - content.soldCopies} 份
                  </p>
                </div>

                <Separator />

                {/* Info */}
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      托管时长
                    </span>
                    <span>{getHostingDurationText(content.hostingMonths)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-muted-foreground flex items-center gap-1 ${isExpiringSoon ? 'text-orange-600' : ''}`}>
                      <Calendar className="h-4 w-4" />
                      剩余时间
                    </span>
                    <span className={isExpiringSoon ? 'text-orange-600 font-medium' : ''}>
                      {remainingDays} 天
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <TrendingUp className="h-4 w-4" />
                      平台佣金
                    </span>
                    <span>{commissionRate}</span>
                  </div>
                </div>

                <Separator />

                {/* Price Breakdown */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">商品价格</span>
                    <span>{formatPrice(content.price)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">平台佣金 ({commissionRate})</span>
                    <span className="text-orange-600">-{formatPrice(commission)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">卖家实得</span>
                    <span className="text-green-600">{formatPrice(sellerIncome)}</span>
                  </div>
                </div>

                {/* Actions */}
                {purchased ? (
                  <div className="space-y-3">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-green-700 mb-2">
                        <CheckCircle className="h-5 w-5" />
                        <span className="font-medium">已购买</span>
                      </div>
                      <p className="text-sm text-green-600 mb-2">
                        您已获得此内容的访问权限
                      </p>
                      {accessKey && (
                        <div className="flex items-center gap-2">
                          <code className="flex-1 bg-white px-2 py-1 rounded text-xs font-mono truncate">
                            {accessKey}
                          </code>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCopyAccessKey}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => navigate('/purchases')}
                    >
                      查看购买记录
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Button
                      className="w-full"
                      size="lg"
                      onClick={handleBuy}
                      disabled={content.status !== 'active' || isCreatingOrder}
                    >
                      {isCreatingOrder ? (
                        <span className="flex items-center gap-2">
                          <span className="animate-spin">⏳</span>
                          创建订单...
                        </span>
                      ) : content.status === 'active' ? (
                        <>
                          <ShoppingCart className="mr-2 h-5 w-5" />
                          立即购买
                        </>
                      ) : (
                        '已售罄'
                      )}
                    </Button>
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={handleShare}
                    >
                      <Share2 className="mr-2 h-4 w-4" />
                      分享
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Security Info */}
            <Card>
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Shield className="h-4 w-4 text-green-600" />
                    <span>安全支付保障</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Lock className="h-4 w-4 text-blue-600" />
                    <span>内容加密存储</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-purple-600" />
                    <span>付费后无限下载</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        content={content}
        order={currentOrder}
        onPayment={handlePayment}
      />
    </div>
  );
}
