import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ContentCard } from '@/components/ContentCard';
import type { Content, User } from '@/types';
import {
  Shield,
  Zap,
  Lock,
  TrendingUp,
  Upload,
  ShoppingBag,
  ChevronRight,
  Star,
  CheckCircle,
} from 'lucide-react';

interface HomeProps {
  user: User | null;
  contents: Content[];
}

export function Home({ user, contents }: HomeProps) {
  const navigate = useNavigate();

  // 获取最新的6个内容
  const latestContents = contents
    .filter(c => c.status === 'active')
    .slice(0, 6);

  const features = [
    {
      icon: Shield,
      title: '安全可靠',
      description: '内容加密存储，访问密钥保护，确保您的数字资产安全。',
    },
    {
      icon: Zap,
      title: '快速便捷',
      description: '一键上传，自动生成购买链接，客户付费即可获取内容。',
    },
    {
      icon: Lock,
      title: '访问控制',
      description: '支持密钥解锁和IP限制，精确控制内容访问权限。',
    },
    {
      icon: TrendingUp,
      title: '阶梯佣金',
      description: '灵活的托管时长选择，佣金比例2%-10%，时间越长越划算。',
    },
  ];

  const commissionTiers = [
    { months: 1, rate: '2%', desc: '短期托管' },
    { months: 3, rate: '5%', desc: '季度托管' },
    { months: 6, rate: '8%', desc: '半年托管' },
    { months: 12, rate: '10%', desc: '年度托管' },
  ];

  const stats = [
    { label: '托管内容', value: '10,000+' },
    { label: '活跃用户', value: '5,000+' },
    { label: '成功交易', value: '50,000+' },
    { label: '累计收入', value: '¥1M+' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="container relative py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <Badge variant="secondary" className="bg-white/20 text-white border-0">
                <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
                内容创作者的首选平台
              </Badge>
              <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                安全托管您的
                <span className="block text-yellow-300">数字内容</span>
              </h1>
              <p className="text-lg lg:text-xl text-white/90 max-w-lg">
                上传、标价、分享，轻松实现内容变现。支持支付宝和微信支付，
                阶梯佣金，托管时间最长一年。
              </p>
              <div className="flex flex-wrap gap-4">
                {user ? (
                  <>
                    <Button
                      size="lg"
                      variant="secondary"
                      className="bg-white text-blue-600 hover:bg-white/90"
                      onClick={() => navigate('/upload')}
                    >
                      <Upload className="mr-2 h-5 w-5" />
                      上传内容
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white text-white hover:bg-white/20"
                      onClick={() => navigate('/market')}
                    >
                      <ShoppingBag className="mr-2 h-5 w-5" />
                      浏览市场
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      size="lg"
                      variant="secondary"
                      className="bg-white text-blue-600 hover:bg-white/90"
                      onClick={() => navigate('/register')}
                    >
                      立即开始
                      <ChevronRight className="ml-2 h-5 w-5" />
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white text-white hover:bg-white/20"
                      onClick={() => navigate('/market')}
                    >
                      浏览内容
                    </Button>
                  </>
                )}
              </div>
              <div className="flex items-center gap-6 text-sm text-white/80">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>免费注册</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>即时到账</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>安全加密</span>
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative">
                <div className="absolute -inset-4 bg-white/10 rounded-2xl blur-2xl" />
                <Card className="relative bg-white/10 backdrop-blur border-white/20">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-green-500 flex items-center justify-center">
                        <Upload className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold">上传内容</p>
                        <p className="text-sm text-white/70">支持各种文件格式</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-blue-500 flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold">设置价格</p>
                        <p className="text-sm text-white/70">自主定价，灵活托管</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-purple-500 flex items-center justify-center">
                        <ShoppingBag className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold">开始销售</p>
                        <p className="text-sm text-white/70">分享链接，客户付费获取</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-muted/30">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl lg:text-4xl font-bold text-blue-600">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">为什么选择 ContentVault</h2>
            <p className="text-muted-foreground">
              我们提供安全、便捷的内容托管和交易服务，让您的数字资产创造最大价值
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="group hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                    <feature.icon className="h-6 w-6 text-blue-600 group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Commission Tiers Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-4">阶梯佣金方案</h2>
            <p className="text-muted-foreground">
              选择适合您的托管时长，佣金比例随托管时间增加，时间越长越划算
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {commissionTiers.map((tier) => (
              <Card key={tier.months} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <p className="text-4xl font-bold text-blue-600 mb-2">{tier.rate}</p>
                  <p className="font-semibold mb-1">{tier.months}个月</p>
                  <p className="text-sm text-muted-foreground">{tier.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Contents Section */}
      {latestContents.length > 0 && (
        <section className="py-20">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold mb-2">最新内容</h2>
                <p className="text-muted-foreground">发现最新上传的优质内容</p>
              </div>
              <Button variant="outline" onClick={() => navigate('/market')}>
                查看全部
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestContents.map((content) => (
                <ContentCard key={content.id} content={content} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 lg:p-12 text-center text-white">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              准备好开始您的内容变现之旅了吗？
            </h2>
            <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
              加入数千名内容创作者，使用 ContentVault 安全托管和销售您的数字内容
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {user ? (
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-white text-blue-600 hover:bg-white/90"
                  onClick={() => navigate('/upload')}
                >
                  <Upload className="mr-2 h-5 w-5" />
                  立即上传
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-white text-blue-600 hover:bg-white/90"
                  onClick={() => navigate('/register')}
                >
                  免费注册
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
