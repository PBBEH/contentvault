import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import type { User, Content, ContentStatus } from '@/types';
import {
  formatPrice,
  formatFileSize,
  getStatusText,
  getStatusColor,
  getProgressPercent,
  getRemainingDays,
  copyToClipboard,
} from '@/lib/utils';
import {
  Package,
  Upload,
  Eye,
  Share2,
  Pause,
  Play,
  Search,
  Copy,
  TrendingUp,
  Calendar,
  Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface MyContentsProps {
  user: User | null;
  contents: Content[];
  onUpdateStatus: (contentId: string, status: ContentStatus) => void;
}

export function MyContents({ user, contents, onUpdateStatus }: MyContentsProps) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContent, setSelectedContent] = useState<Content | null>(null);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen py-20">
        <div className="container text-center">
          <h1 className="text-2xl font-bold mb-2">请先登录</h1>
          <p className="text-muted-foreground mb-4">登录后才能查看您的内容</p>
          <Button onClick={() => navigate('/login')}>去登录</Button>
        </div>
      </div>
    );
  }

  const userContents = contents.filter((c) => c.sellerId === user.id);

  const filteredContents = userContents.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeContents = filteredContents.filter((c) => c.status === 'active');
  const soldOutContents = filteredContents.filter((c) => c.status === 'sold_out');
  const expiredContents = filteredContents.filter((c) => c.status === 'expired');

  const handleShare = (content: Content) => {
    setSelectedContent(content);
    setIsShareDialogOpen(true);
  };

  const copyShareLink = async () => {
    if (selectedContent) {
      const link = `${window.location.origin}/content/${selectedContent.id}`;
      const success = await copyToClipboard(link);
      if (success) {
        toast.success('分享链接已复制');
      }
    }
  };

  const toggleStatus = (content: Content) => {
    const newStatus: ContentStatus = content.status === 'active' ? 'disabled' : 'active';
    onUpdateStatus(content.id, newStatus);
    toast.success(content.status === 'active' ? '内容已下架' : '内容已上架');
  };

  const ContentList = ({ items }: { items: Content[] }) => {
    if (items.length === 0) {
      return (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">暂无内容</p>
        </div>
      );
    }

    return (
      <div className="grid gap-4">
        {items.map((content) => {
          const progressPercent = getProgressPercent(content.soldCopies, content.totalCopies);
          const remainingDays = getRemainingDays(content.expiresAt);

          return (
            <Card key={content.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Package className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold truncate">{content.title}</h3>
                          <Badge variant="secondary" className={getStatusColor(content.status)}>
                            {getStatusText(content.status)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {content.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            {content.soldCopies}/{content.totalCopies} 已售
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatFileSize(content.fileSize)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            剩余 {remainingDays} 天
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="w-full lg:w-32">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">销售进度</span>
                      <span>{progressPercent}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 transition-all"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Price */}
                  <div className="text-right lg:w-24">
                    <p className="text-lg font-bold text-blue-600">
                      {formatPrice(content.price)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {content.downloads} 次下载
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => navigate(`/content/${content.id}`)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleShare(content)}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                    {content.status === 'active' || content.status === 'disabled' ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleStatus(content)}
                      >
                        {content.status === 'active' ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">我的内容</h1>
            <p className="text-muted-foreground">
              管理您上传的内容，查看销售情况
            </p>
          </div>
          <Button onClick={() => navigate('/upload')}>
            <Upload className="mr-2 h-4 w-4" />
            上传新内容
          </Button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索内容标题或描述..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">
              全部 ({filteredContents.length})
            </TabsTrigger>
            <TabsTrigger value="active">
              销售中 ({activeContents.length})
            </TabsTrigger>
            <TabsTrigger value="sold_out">
              已售罄 ({soldOutContents.length})
            </TabsTrigger>
            <TabsTrigger value="expired">
              已过期 ({expiredContents.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <ContentList items={filteredContents} />
          </TabsContent>
          <TabsContent value="active">
            <ContentList items={activeContents} />
          </TabsContent>
          <TabsContent value="sold_out">
            <ContentList items={soldOutContents} />
          </TabsContent>
          <TabsContent value="expired">
            <ContentList items={expiredContents} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Share Dialog */}
      <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>分享内容</DialogTitle>
            <DialogDescription>
              复制以下链接分享给您的客户
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Input
                value={selectedContent ? `${window.location.origin}/content/${selectedContent.id}` : ''}
                readOnly
              />
              <Button onClick={copyShareLink}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              客户通过此链接访问并购买后，您将获得收入
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
