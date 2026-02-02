import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { Content } from '@/types';
import {
  formatPrice,
  formatFileSize,
  getStatusText,
  getStatusColor,
  getHostingDurationText,
  getProgressPercent,
  getFileIcon,
  getRemainingDays,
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
} from 'lucide-react';

interface ContentCardProps {
  content: Content;
  showManageActions?: boolean;
  onManage?: (content: Content) => void;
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

export function ContentCard({ content, showManageActions, onManage }: ContentCardProps) {
  const navigate = useNavigate();
  
  const fileIconType = getFileIcon(content.fileType);
  const FileIcon = fileIconMap[fileIconType] || File;
  
  const progressPercent = getProgressPercent(content.soldCopies, content.totalCopies);
  const remainingDays = getRemainingDays(content.expiresAt);
  
  const isLowStock = content.totalCopies - content.soldCopies <= 5 && content.status === 'active';
  const isExpiringSoon = remainingDays <= 7 && content.status === 'active';

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer"
      onClick={() => !showManageActions && navigate(`/content/${content.id}`)}>
      <CardHeader className="p-4 pb-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
              <FileIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-base line-clamp-1 group-hover:text-blue-600 transition-colors">
                {content.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(content.fileSize)} · {content.fileName.split('.').pop()?.toUpperCase()}
              </p>
            </div>
          </div>
          <Badge variant="secondary" className={getStatusColor(content.status)}>
            {getStatusText(content.status)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 min-h-[40px]">
          {content.description}
        </p>

        {/* Sales Progress */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">销售进度</span>
            <span className={`font-medium ${isLowStock ? 'text-orange-600' : ''}`}>
              {content.soldCopies}/{content.totalCopies} 份
            </span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>{getHostingDurationText(content.hostingMonths)}</span>
          </div>
          <div className={`flex items-center gap-1.5 ${isExpiringSoon ? 'text-orange-600' : 'text-muted-foreground'}`}>
            <Calendar className="h-3.5 w-3.5" />
            <span>剩余 {remainingDays} 天</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>{content.downloads} 次下载</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Package className="h-3.5 w-3.5" />
            <span>还剩 {content.totalCopies - content.soldCopies} 份</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src={content.sellerAvatar}
            alt={content.sellerName}
            className="h-6 w-6 rounded-full"
          />
          <span className="text-xs text-muted-foreground">{content.sellerName}</span>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-blue-600">
            {formatPrice(content.price)}
          </span>
          
          {showManageActions ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                onManage?.(content);
              }}
            >
              管理
            </Button>
          ) : (
            <Button
              size="sm"
              disabled={content.status !== 'active'}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/content/${content.id}`);
              }}
            >
              {content.status === 'active' ? '立即购买' : '已售罄'}
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
