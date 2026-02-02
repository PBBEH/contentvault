import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Home } from '@/pages/Home';
import { Market } from '@/pages/Market';
import { ContentDetail } from '@/pages/ContentDetail';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { UploadPage } from '@/pages/Upload';
import { Dashboard } from '@/pages/Dashboard';
import { MyContents } from '@/pages/MyContents';
import { Purchases } from '@/pages/Purchases';
import { useAuth } from '@/hooks/useAuth';
import { useContent } from '@/hooks/useContent';
import { useOrder } from '@/hooks/useOrder';
import type { Order, HostingDuration } from '@/types';
import { toast } from 'sonner';

function App() {
  const { user, isLoading: authLoading, login, register, logout, addBalance } = useAuth();
  const {
    contents,
    isLoading: contentLoading,
    getAllContents,
    getContentById,
    uploadContent,
    updateContentStatus,
  } = useContent();
  const {
    createOrder,
    processPayment,
    getUserPurchases,
    getUserSales,
    getOrderById,
    recordDownload,
    getPurchaseStats,
    getSalesStats,
    isLoading: orderLoading,
  } = useOrder();

  // 包装上传函数
  const handleUpload = async (data: {
    title: string;
    description: string;
    file: File;
    price: number;
    hostingMonths: HostingDuration;
    totalCopies: number;
  }) => {
    if (!user) {
      toast.error('请先登录');
      return;
    }
    await uploadContent(user.id, user.username, user.avatar, data);
  };

  // 包装创建订单函数
  const handleCreateOrder = async (contentId: string): Promise<Order | null> => {
    if (!user) {
      toast.error('请先登录');
      return null;
    }
    const content = getContentById(contentId);
    if (!content) {
      toast.error('内容不存在');
      return null;
    }
    if (content.sellerId === user.id) {
      toast.error('不能购买自己的内容');
      return null;
    }
    return await createOrder(user.id, user.email, content);
  };

  // 包装支付处理函数
  const handleProcessPayment = async (
    orderId: string,
    paymentMethod: 'alipay' | 'wechat'
  ): Promise<boolean> => {
    const success = await processPayment(orderId, paymentMethod, '127.0.0.1');
    if (success) {
      const order = getOrderById(orderId);
      if (order && user) {
        // 给卖家增加余额
        addBalance(order.sellerIncome);
      }
    }
    return success;
  };

  // 检查是否已购买
  const hasPurchased = (contentId: string): boolean => {
    if (!user) return false;
    const userPurchases = getUserPurchases(user.id);
    return userPurchases.some((p) => p.contentId === contentId);
  };

  // 获取购买密钥
  const getPurchaseAccessKey = (contentId: string): string | undefined => {
    if (!user) return undefined;
    const userPurchases = getUserPurchases(user.id);
    const purchase = userPurchases.find((p) => p.contentId === contentId);
    return purchase?.accessKey;
  };

  // 获取统计数据
  const purchaseStats = user ? getPurchaseStats(user.id) : { totalPurchases: 0, totalSpent: 0 };
  const salesStats = user
    ? getSalesStats(user.id)
    : { totalSales: 0, totalRevenue: 0, totalCommission: 0, totalNetIncome: 0 };

  if (authLoading || contentLoading || orderLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar user={user} onLogout={logout} />
        <main className="flex-1">
          <Routes>
            <Route
              path="/"
              element={<Home user={user} contents={getAllContents()} />}
            />
            <Route
              path="/market"
              element={<Market contents={getAllContents()} />}
            />
            <Route
              path="/content/:id"
              element={
                <ContentDetail
                  user={user}
                  contents={contents}
                  onCreateOrder={handleCreateOrder}
                  onProcessPayment={handleProcessPayment}
                  hasPurchased={hasPurchased}
                  getPurchaseAccessKey={getPurchaseAccessKey}
                />
              }
            />
            <Route
              path="/login"
              element={
                user ? <Navigate to="/" /> : <Login onLogin={login} />
              }
            />
            <Route
              path="/register"
              element={
                user ? <Navigate to="/" /> : <Register onRegister={register} />
              }
            />
            <Route
              path="/upload"
              element={
                user ? (
                  <UploadPage user={user} onUpload={handleUpload} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/dashboard"
              element={
                user ? (
                  <Dashboard
                    user={user}
                    contents={contents}
                    purchases={user ? getUserPurchases(user.id) : []}
                    sales={user ? getUserSales(user.id) : []}
                    purchaseStats={purchaseStats}
                    salesStats={salesStats}
                  />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/my-contents"
              element={
                user ? (
                  <MyContents
                    user={user}
                    contents={contents}
                    onUpdateStatus={updateContentStatus}
                  />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/purchases"
              element={
                user ? (
                  <Purchases
                    user={user}
                    purchases={user ? getUserPurchases(user.id) : []}
                    onRecordDownload={recordDownload}
                  />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <Footer />
        <Toaster position="top-center" richColors />
      </div>
    </Router>
  );
}

export default App;
