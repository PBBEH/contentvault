import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import type { User, HostingDuration } from '@/types';
import {
  formatPrice,
  calculateCommission,
  calculateSellerIncome,
  getCommissionRateText,
  getHostingDurationText,
  formatFileSize,
} from '@/lib/utils';
import {
  Upload,
  File,
  X,
  DollarSign,
  Package,
  Clock,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

interface UploadProps {
  user: User | null;
  onUpload: (data: {
    title: string;
    description: string;
    file: File;
    price: number;
    hostingMonths: HostingDuration;
    totalCopies: number;
  }) => Promise<void>;
}

export function UploadPage({ user, onUpload }: UploadProps) {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [price, setPrice] = useState<number>(0);
  const [hostingMonths, setHostingMonths] = useState<HostingDuration>(3);
  const [totalCopies, setTotalCopies] = useState<number>(50);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // 计算佣金和收入
  const commission = calculateCommission(price, hostingMonths);
  const sellerIncome = calculateSellerIncome(price, hostingMonths);
  const commissionRate = getCommissionRateText(hostingMonths);

  const handleFileSelect = (selectedFile: File) => {
    // 检查文件大小 (最大 500MB)
    if (selectedFile.size > 500 * 1024 * 1024) {
      toast.error('文件过大', {
        description: '单个文件大小不能超过 500MB',
      });
      return;
    }
    setFile(selectedFile);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('请先登录');
      navigate('/login');
      return;
    }

    if (!title.trim()) {
      toast.error('请输入内容标题');
      return;
    }

    if (!description.trim()) {
      toast.error('请输入内容描述');
      return;
    }

    if (!file) {
      toast.error('请选择要上传的文件');
      return;
    }

    if (price <= 0) {
      toast.error('请设置有效的价格');
      return;
    }

    if (totalCopies <= 0) {
      toast.error('请设置有效的份数');
      return;
    }

    setIsUploading(true);
    
    try {
      await onUpload({
        title: title.trim(),
        description: description.trim(),
        file,
        price,
        hostingMonths,
        totalCopies,
      });
      
      toast.success('上传成功！', {
        description: '您的内容已发布到市场',
      });
      
      navigate('/my-contents');
    } catch {
      toast.error('上传失败', {
        description: '请稍后重试',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen py-20">
        <div className="container text-center">
          <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-10 w-10 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">请先登录</h1>
          <p className="text-muted-foreground mb-4">登录后才能上传内容</p>
          <Button onClick={() => navigate('/login')}>去登录</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">上传内容</h1>
          <p className="text-muted-foreground">
            上传您的数字内容，设置价格和托管时长，开始赚取收入
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                文件上传
              </CardTitle>
              <CardDescription>
                支持各种文件格式，单个文件最大 500MB
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!file ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-muted-foreground/25 hover:border-muted-foreground/50'
                  }`}
                >
                  <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-lg font-medium mb-2">点击或拖拽文件到此处</p>
                  <p className="text-sm text-muted-foreground">
                    支持图片、视频、文档、压缩包等各种格式
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={(e) => {
                      const selectedFile = e.target.files?.[0];
                      if (selectedFile) {
                        handleFileSelect(selectedFile);
                      }
                    }}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <File className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-muted-foreground/10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Content Info */}
          <Card>
            <CardHeader>
              <CardTitle>内容信息</CardTitle>
              <CardDescription>
                填写内容的基本信息，让买家更好地了解您的产品
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">
                  内容标题 <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="请输入内容标题"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={100}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {title.length}/100
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">
                  内容描述 <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="详细描述您的内容，包括特点、用途、格式等信息"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {description.length}/500
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Pricing & Settings */}
          <Card>
            <CardHeader>
              <CardTitle>定价与设置</CardTitle>
              <CardDescription>
                设置价格、托管时长和销售份数
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Price */}
              <div className="space-y-2">
                <Label htmlFor="price">
                  价格 (元) <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="price"
                    type="number"
                    placeholder="0.00"
                    value={price || ''}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    min={0}
                    step={0.01}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Hosting Duration */}
              <div className="space-y-2">
                <Label>
                  托管时长 <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={hostingMonths.toString()}
                  onValueChange={(v) => setHostingMonths(Number(v) as HostingDuration)}
                >
                  <SelectTrigger>
                    <Clock className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="选择托管时长" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">
                      1个月 (佣金 2%)
                    </SelectItem>
                    <SelectItem value="3">
                      3个月 (佣金 5%)
                    </SelectItem>
                    <SelectItem value="6">
                      6个月 (佣金 8%)
                    </SelectItem>
                    <SelectItem value="12">
                      12个月 (佣金 10%)
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  托管时间越长，平台佣金比例越高，但您的内容可获得更长时间的曝光
                </p>
              </div>

              {/* Total Copies */}
              <div className="space-y-2">
                <Label>
                  销售份数 <span className="text-red-500">*</span>
                </Label>
                <div className="flex items-center gap-4">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <Slider
                    value={[totalCopies]}
                    onValueChange={(v) => setTotalCopies(v[0])}
                    min={1}
                    max={1000}
                    step={1}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    value={totalCopies}
                    onChange={(e) => setTotalCopies(Number(e.target.value))}
                    min={1}
                    max={1000}
                    className="w-20"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  设置可销售的总份数，售完即止
                </p>
              </div>

              {/* Price Preview */}
              {price > 0 && (
                <div className="bg-muted rounded-lg p-4 space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    收入预览
                  </h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">销售价格</span>
                      <span>{formatPrice(price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">平台佣金 ({commissionRate})</span>
                      <span className="text-orange-600">-{formatPrice(commission)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">托管时长</span>
                      <span>{getHostingDurationText(hostingMonths)}</span>
                    </div>
                    <div className="border-t pt-1 mt-1">
                      <div className="flex justify-between font-medium">
                        <span>预计收入</span>
                        <span className="text-green-600">{formatPrice(sellerIncome)}</span>
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>如果全部售出 ({totalCopies}份)</span>
                      <span className="text-green-600">{formatPrice(sellerIncome * totalCopies)}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex items-center gap-4">
            <Button
              type="submit"
              size="lg"
              className="flex-1"
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  上传中...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-5 w-5" />
                  发布内容
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => navigate(-1)}
              disabled={isUploading}
            >
              取消
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
