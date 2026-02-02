import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import type { Content, PaymentMethod, Order } from '@/types';
import {
  formatPrice,
  calculateCommission,
  calculateSellerIncome,
  getCommissionRateText,
} from '@/lib/utils';
import { AlipayIcon, WechatIcon } from './PaymentIcons';
import { Loader2, CheckCircle, XCircle, Copy, QrCode } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: Content | null;
  order: Order | null;
  onPayment: (method: PaymentMethod) => Promise<boolean>;
}

export function PaymentModal({ isOpen, onClose, content, order, onPayment }: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('alipay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  const [showQRCode, setShowQRCode] = useState(false);

  if (!content || !order) return null;

  const commission = calculateCommission(content.price, content.hostingMonths);
  const sellerIncome = calculateSellerIncome(content.price, content.hostingMonths);
  const commissionRate = getCommissionRateText(content.hostingMonths);

  const handlePayment = async () => {
    setIsProcessing(true);
    setPaymentStatus('processing');
    setShowQRCode(true);

    // 模拟扫码过程
    await new Promise(resolve => setTimeout(resolve, 2000));

    const success = await onPayment(paymentMethod);
    
    if (success) {
      setPaymentStatus('success');
      toast.success('支付成功！', {
        description: '您现在可以下载内容了。',
      });
    } else {
      setPaymentStatus('failed');
      toast.error('支付失败', {
        description: '请重试或更换支付方式。',
      });
    }
    
    setIsProcessing(false);
  };

  const handleClose = () => {
    if (!isProcessing) {
      setPaymentStatus('idle');
      setShowQRCode(false);
      onClose();
    }
  };

  const copyOrderId = () => {
    navigator.clipboard.writeText(order.id);
    toast.success('订单号已复制');
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>确认支付</DialogTitle>
          <DialogDescription>
            订单号: {order.id}
            <button
              onClick={copyOrderId}
              className="ml-2 text-blue-600 hover:text-blue-800"
            >
              <Copy className="h-3 w-3 inline" />
            </button>
          </DialogDescription>
        </DialogHeader>

        {paymentStatus === 'idle' && (
          <div className="space-y-6">
            {/* Order Summary */}
            <div className="bg-muted rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">商品名称</span>
                <span className="font-medium">{content.title}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">商品价格</span>
                <span className="font-medium">{formatPrice(content.price)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">托管时长</span>
                <span>{content.hostingMonths}个月</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">平台佣金 ({commissionRate})</span>
                <span className="text-orange-600">-{formatPrice(commission)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">卖家实得</span>
                <span className="text-green-600">{formatPrice(sellerIncome)}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="font-semibold">实付金额</span>
                <span className="text-xl font-bold text-blue-600">{formatPrice(content.price)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-3">
              <Label>选择支付方式</Label>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
                className="grid grid-cols-2 gap-4"
              >
                <div>
                  <RadioGroupItem
                    value="alipay"
                    id="alipay"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="alipay"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-blue-500 peer-data-[state=checked]:bg-blue-50 [&:has([data-state=checked])]:border-blue-500 cursor-pointer"
                  >
                    <AlipayIcon className="h-8 w-8 mb-2" />
                    <span className="text-sm font-medium">支付宝</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value="wechat"
                    id="wechat"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="wechat"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-green-500 peer-data-[state=checked]:bg-green-50 [&:has([data-state=checked])]:border-green-500 cursor-pointer"
                  >
                    <WechatIcon className="h-8 w-8 mb-2" />
                    <span className="text-sm font-medium">微信支付</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handlePayment}
            >
              确认支付 {formatPrice(content.price)}
            </Button>
          </div>
        )}

        {paymentStatus === 'processing' && showQRCode && (
          <div className="py-8 text-center space-y-4">
            <div className="flex justify-center">
              <div className="h-48 w-48 bg-white border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <QrCode className="h-24 w-24 mx-auto text-gray-400" />
                  <p className="text-xs text-muted-foreground mt-2">
                    请使用{paymentMethod === 'alipay' ? '支付宝' : '微信'}扫码
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>等待支付完成...</span>
            </div>
          </div>
        )}

        {paymentStatus === 'success' && (
          <div className="py-8 text-center space-y-4">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            <div>
              <h3 className="text-lg font-semibold text-green-600">支付成功！</h3>
              <p className="text-sm text-muted-foreground mt-1">
                您已成功购买该内容
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-left">
              <p className="text-sm">
                <span className="text-muted-foreground">访问密钥:</span>{' '}
                <span className="font-mono font-medium">{order.accessKey}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                请妥善保存，您可以在购买记录中查看
              </p>
            </div>
            <Button onClick={handleClose} className="w-full">
              完成
            </Button>
          </div>
        )}

        {paymentStatus === 'failed' && (
          <div className="py-8 text-center space-y-4">
            <XCircle className="h-16 w-16 text-red-500 mx-auto" />
            <div>
              <h3 className="text-lg font-semibold text-red-600">支付失败</h3>
              <p className="text-sm text-muted-foreground mt-1">
                请检查支付方式后重试
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleClose} className="flex-1">
                取消
              </Button>
              <Button onClick={() => setPaymentStatus('idle')} className="flex-1">
                重试
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
