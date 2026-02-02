import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type { User, PurchaseRecord } from '@/types';
import {
  formatPrice,
  formatDate,
  formatFileSize,
  getRemainingDays,
  copyToClipboard,
  getFileIcon,
} from '@/lib/utils';
import {
  ShoppingBag,
  Search,
  Download,
  Key,
  Copy,
  ExternalLink,
  File,
  Image,
  Video,
  Music,
  FileText,
  Archive,
  Table,
  Presentation,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface PurchasesProps {
  user: User | null;
  purchases: PurchaseRecord[];
  onRecordDownload: (purchaseId: string) => void;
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

export function Purchases({ user, purchases, onRecordDownload }: PurchasesProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPurchase, setSelectedPurchase] = useState<PurchaseRecord | null>(null);
  const [isAccessKeyDialogOpen, setIsAccessKeyDialogOpen] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen py-20">
        <div className="container text-center">
          <h1 className="text-2xl font-bold mb-2">请先登录</h1>
          <p className="text-muted-foreground mb-4">登录后才能查看购买记录</p>
          <Button onClick={() => navigate('/login')}>去登录</Button>
        </div>
      </div>
    );
  }

  const filteredPurchases = purchases.filter(
    (p) =>
      p.contentTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.fileName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopyAccessKey = async (key: string) => {
    const success = await copyToClipboard(key);
    if (success) {
      toast.success('访问密钥已复制');
    }
  };

  const handleDownload = (purchase: PurchaseRecord) => {
    // 模拟下载
    onRecordDownload(purchase.id);
    toast.success('开始下载', {
      description: purchase.fileName,
    });
  };

  const showAccessKey = (purchase: PurchaseRecord) => {
    setSelectedPurchase(purchase);
    setIsAccessKeyDialogOpen(true);
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">购买记录</h1>
          <p className="text-muted-foreground">
            查看您购买的内容，使用访问密钥下载文件
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">总购买</p>
              <p className="text-2xl font-bold">{purchases.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">总消费</p>
              <p className="text-2xl font-bold">
                {formatPrice(purchases.reduce((sum, p) => sum + p.price, 0))}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">有效内容</p>
              <p className="text-2xl font-bold">
                {purchases.filter((p) => getRemainingDays(p.expiresAt) > 0).length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">总下载</p>
              <p className="text-2xl font-bold">
                {purchases.reduce((sum, p) => sum + p.downloadCount, 0)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索购买的内容..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Purchases List */}
        {filteredPurchases.length > 0 ? (
          <div className="grid gap-4">
            {filteredPurchases.map((purchase) => {
              const fileIconType = getFileIcon(purchase.fileType);
              const FileIcon = fileIconMap[fileIconType] || File;
              const remainingDays = getRemainingDays(purchase.expiresAt);
              const isExpired = remainingDays === 0;

              return (
                <Card key={purchase.id} className={isExpired ? 'opacity-60' : ''}>
                  <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-3">
                          <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileIcon className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold truncate">
                                {purchase.contentTitle}
                              </h3>
                              {isExpired ? (
                                <Badge variant="secondary" className="bg-red-100 text-red-800">
                                  已过期
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="bg-green-100 text-green-800">
                                  有效
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {purchase.fileName} · {formatFileSize(purchase.fileSize)}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                              <span>购买于 {formatDate(purchase.purchasedAt)}</span>
                              <span>·</span>
                              <span className={isExpired ? 'text-red-600' : ''}>
                                剩余 {remainingDays} 天
                              </span>
                              <span>·</span>
                              <span>已下载 {purchase.downloadCount} 次</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="text-right lg:w-24">
                        <p className="text-lg font-bold">{formatPrice(purchase.price)}</p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => showAccessKey(purchase)}
                        >
                          <Key className="mr-2 h-4 w-4" />
                          查看密钥
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleDownload(purchase)}
                          disabled={isExpired}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          下载
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">暂无购买记录</h3>
            <p className="text-muted-foreground mb-4">
              您还没有购买任何内容
            </p>
            <Button onClick={() => navigate('/market')}>
              <ExternalLink className="mr-2 h-4 w-4" />
              去市场看看
            </Button>
          </div>
        )}
      </div>

      {/* Access Key Dialog */}
      <Dialog open={isAccessKeyDialogOpen} onOpenChange={setIsAccessKeyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>访问密钥</DialogTitle>
            <DialogDescription>
              使用此密钥可以访问和下载内容
            </DialogDescription>
          </DialogHeader>
          {selectedPurchase && (
            <div className="space-y-4">
              <div className="bg-muted rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-2">内容</p>
                <p className="font-medium">{selectedPurchase.contentTitle}</p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground mb-2">访问密钥</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-muted px-3 py-2 rounded-lg text-sm font-mono break-all">
                    {selectedPurchase.accessKey}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleCopyAccessKey(selectedPurchase.accessKey)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">使用说明</p>
                    <p className="text-sm text-blue-600 mt-1">
                      1. 复制访问密钥<br />
                      2. 在内容页面输入密钥即可解锁下载<br />
                      3. 密钥与您的账户绑定，请勿泄露给他人
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>
                  有效期至: {formatDate(selectedPurchase.expiresAt)}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
