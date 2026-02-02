import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { User, Content, PurchaseRecord, SaleRecord } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import {
  Wallet,
  Package,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Upload,
  Eye,
} from 'lucide-react';

interface DashboardProps {
  user: User | null;
  contents: Content[];
  purchases: PurchaseRecord[];
  sales: SaleRecord[];
  purchaseStats: { totalPurchases: number; totalSpent: number };
  salesStats: { totalSales: number; totalRevenue: number; totalCommission: number; totalNetIncome: number };
}

export function Dashboard({
  user,
  contents,
  purchases,
  sales,
  purchaseStats,
  salesStats,
}: DashboardProps) {
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="min-h-screen py-20">
        <div className="container text-center">
          <h1 className="text-2xl font-bold mb-2">请先登录</h1>
          <p className="text-muted-foreground mb-4">登录后才能查看面板</p>
          <Button onClick={() => navigate('/login')}>去登录</Button>
        </div>
      </div>
    );
  }

  const userContents = contents.filter((c) => c.sellerId === user.id);
  const activeContents = userContents.filter((c) => c.status === 'active');

  return (
    <div className="min-h-screen py-8">
      <div className="container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">我的面板</h1>
          <p className="text-muted-foreground">
            欢迎回来，{user.username}！查看您的内容表现和收入情况
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">账户余额</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatPrice(user.balance)}
                  </p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Wallet className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">累计收入</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatPrice(user.totalEarned)}
                  </p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">我的内容</p>
                  <p className="text-2xl font-bold">{userContents.length}</p>
                  <p className="text-xs text-muted-foreground">
                    {activeContents.length} 个销售中
                  </p>
                </div>
                <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Package className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">购买记录</p>
                  <p className="text-2xl font-bold">{purchaseStats.totalPurchases}</p>
                  <p className="text-xs text-muted-foreground">
                    共消费 {formatPrice(purchaseStats.totalSpent)}
                  </p>
                </div>
                <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <ShoppingBag className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="sales" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-auto">
            <TabsTrigger value="sales">销售统计</TabsTrigger>
            <TabsTrigger value="contents">我的内容</TabsTrigger>
            <TabsTrigger value="purchases">购买记录</TabsTrigger>
          </TabsList>

          {/* Sales Tab */}
          <TabsContent value="sales" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">总销售额</p>
                      <p className="text-xl font-bold">{formatPrice(salesStats.totalRevenue)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <ArrowDownRight className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">平台佣金</p>
                      <p className="text-xl font-bold text-orange-600">
                        -{formatPrice(salesStats.totalCommission)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <ArrowUpRight className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">净收入</p>
                      <p className="text-xl font-bold text-green-600">
                        {formatPrice(salesStats.totalNetIncome)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>最近销售</CardTitle>
              </CardHeader>
              <CardContent>
                {sales.length > 0 ? (
                  <div className="space-y-4">
                    {sales.slice(0, 5).map((sale) => (
                      <div
                        key={sale.id}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{sale.contentTitle}</p>
                          <p className="text-sm text-muted-foreground">
                            买家: {sale.buyerEmail} · {formatDate(sale.soldAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600">
                            +{formatPrice(sale.netIncome)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            佣金: {formatPrice(sale.commission)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">暂无销售记录</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => navigate('/upload')}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      上传内容
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contents Tab */}
          <TabsContent value="contents">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>我的内容</CardTitle>
                <Button size="sm" onClick={() => navigate('/upload')}>
                  <Upload className="mr-2 h-4 w-4" />
                  上传新内容
                </Button>
              </CardHeader>
              <CardContent>
                {userContents.length > 0 ? (
                  <div className="space-y-4">
                    {userContents.slice(0, 5).map((content) => (
                      <div
                        key={content.id}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Package className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">{content.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {content.soldCopies}/{content.totalCopies} 已售 · {' '}
                              {formatPrice(content.price)}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/content/${content.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">您还没有上传任何内容</p>
                    <Button
                      className="mt-4"
                      onClick={() => navigate('/upload')}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      上传第一个内容
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Purchases Tab */}
          <TabsContent value="purchases">
            <Card>
              <CardHeader>
                <CardTitle>购买记录</CardTitle>
              </CardHeader>
              <CardContent>
                {purchases.length > 0 ? (
                  <div className="space-y-4">
                    {purchases.slice(0, 5).map((purchase) => (
                      <div
                        key={purchase.id}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{purchase.contentTitle}</p>
                          <p className="text-sm text-muted-foreground">
                            购买于 {formatDate(purchase.purchasedAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatPrice(purchase.price)}</p>
                          <p className="text-xs text-muted-foreground">
                            下载 {purchase.downloadCount} 次
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">暂无购买记录</p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => navigate('/market')}
                    >
                      <ShoppingBag className="mr-2 h-4 w-4" />
                      去市场看看
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
