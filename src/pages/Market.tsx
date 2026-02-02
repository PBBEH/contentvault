import { useState, useMemo } from 'react';
import { ContentCard } from '@/components/ContentCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Content, ContentFilters } from '@/types';
import { Search, SlidersHorizontal, X } from 'lucide-react';

interface MarketProps {
  contents: Content[];
}

export function Market({ contents }: MarketProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<ContentFilters>({
    sortBy: 'newest',
  });
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState<{ min?: number; max?: number }>({});

  // 过滤和排序内容
  const filteredContents = useMemo(() => {
    let result = contents.filter(c => c.status === 'active');

    // 搜索过滤
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        c =>
          c.title.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query) ||
          c.sellerName.toLowerCase().includes(query)
      );
    }

    // 价格过滤
    if (priceRange.min !== undefined) {
      result = result.filter(c => c.price >= priceRange.min!);
    }
    if (priceRange.max !== undefined) {
      result = result.filter(c => c.price <= priceRange.max!);
    }

    // 排序
    switch (filters.sortBy) {
      case 'price_asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'popular':
        result.sort((a, b) => b.soldCopies - a.soldCopies);
        break;
      case 'newest':
      default:
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    return result;
  }, [contents, searchQuery, priceRange, filters.sortBy]);

  const clearFilters = () => {
    setSearchQuery('');
    setPriceRange({});
    setFilters({ sortBy: 'newest' });
  };

  const hasActiveFilters = searchQuery || priceRange.min !== undefined || priceRange.max !== undefined;

  return (
    <div className="min-h-screen py-8">
      <div className="container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">内容市场</h1>
          <p className="text-muted-foreground">
            发现优质数字内容，支持创作者，获取您需要的资源
          </p>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索内容标题、描述或创作者..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className={showFilters ? 'bg-muted' : ''}
              >
                <SlidersHorizontal className="mr-2 h-4 w-4" />
                筛选
              </Button>
              <Select
                value={filters.sortBy}
                onValueChange={(v) => setFilters({ ...filters, sortBy: v as ContentFilters['sortBy'] })}
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="排序方式" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">最新发布</SelectItem>
                  <SelectItem value="price_asc">价格从低到高</SelectItem>
                  <SelectItem value="price_desc">价格从高到低</SelectItem>
                  <SelectItem value="popular">最受欢迎</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="bg-muted rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">价格范围</h3>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    清除筛选
                  </Button>
                )}
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-sm text-muted-foreground mb-1 block">最低价</label>
                  <Input
                    type="number"
                    placeholder="¥0"
                    value={priceRange.min || ''}
                    onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value ? Number(e.target.value) : undefined })}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-sm text-muted-foreground mb-1 block">最高价</label>
                  <Input
                    type="number"
                    placeholder="不限"
                    value={priceRange.max || ''}
                    onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value ? Number(e.target.value) : undefined })}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            共找到 <span className="font-medium text-foreground">{filteredContents.length}</span> 个内容
          </p>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              清除所有筛选
            </Button>
          )}
        </div>

        {filteredContents.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredContents.map((content) => (
              <ContentCard key={content.id} content={content} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">未找到相关内容</h3>
            <p className="text-muted-foreground mb-4">
              尝试调整搜索关键词或筛选条件
            </p>
            {hasActiveFilters && (
              <Button onClick={clearFilters}>清除筛选</Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
