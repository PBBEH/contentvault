import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured, type DbOrder, type DbPurchase, type DbSale } from '@/supabase/client';
import type { Order, PaymentMethod, PurchaseRecord, SaleRecord, Content } from '@/types';
import { generateOrderId, generateAccessKey, calculateCommission, calculateSellerIncome } from '@/lib/utils';

// Mock storage keys
const ORDERS_STORAGE_KEY = 'contentvault_orders';
const PURCHASES_STORAGE_KEY = 'contentvault_purchases';
const SALES_STORAGE_KEY = 'contentvault_sales';

export function useOrder() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      
      if (!isSupabaseConfigured) {
        // Mock mode - load from localStorage
        const storedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
        const storedPurchases = localStorage.getItem(PURCHASES_STORAGE_KEY);
        const storedSales = localStorage.getItem(SALES_STORAGE_KEY);

        if (storedOrders) {
          try {
            const parsed = JSON.parse(storedOrders);
            setOrders(parsed.map((o: Order) => ({
              ...o,
              createdAt: new Date(o.createdAt),
              paidAt: o.paidAt ? new Date(o.paidAt) : undefined,
            })));
          } catch { setOrders([]); }
        }

        if (storedPurchases) {
          try {
            const parsed = JSON.parse(storedPurchases);
            setPurchases(parsed.map((p: PurchaseRecord) => ({
              ...p,
              purchasedAt: new Date(p.purchasedAt),
              expiresAt: new Date(p.expiresAt),
              lastDownloadAt: p.lastDownloadAt ? new Date(p.lastDownloadAt) : undefined,
            })));
          } catch { setPurchases([]); }
        }

        if (storedSales) {
          try {
            const parsed = JSON.parse(storedSales);
            setSales(parsed.map((s: SaleRecord) => ({
              ...s,
              soldAt: new Date(s.soldAt),
            })));
          } catch { setSales([]); }
        }

        setIsLoading(false);
        return;
      }

      // Supabase mode
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (ordersData) setOrders(ordersData.map(mapDbOrderToOrder));

      const { data: purchasesData } = await supabase
        .from('purchases')
        .select('*')
        .order('purchased_at', { ascending: false });
      
      if (purchasesData) setPurchases(purchasesData.map(mapDbPurchaseToPurchase));

      const { data: salesData } = await supabase
        .from('sales')
        .select('*')
        .order('sold_at', { ascending: false });
      
      if (salesData) setSales(salesData.map(mapDbSaleToSale));

      setIsLoading(false);
    };

    loadData();
  }, []);

  const saveOrders = useCallback((newOrders: Order[]) => {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(newOrders));
    setOrders(newOrders);
  }, []);

  const savePurchases = useCallback((newPurchases: PurchaseRecord[]) => {
    localStorage.setItem(PURCHASES_STORAGE_KEY, JSON.stringify(newPurchases));
    setPurchases(newPurchases);
  }, []);

  const saveSales = useCallback((newSales: SaleRecord[]) => {
    localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(newSales));
    setSales(newSales);
  }, []);

  const createOrder = useCallback(async (
    buyerId: string,
    buyerEmail: string,
    content: Content
  ): Promise<Order> => {
    const commission = calculateCommission(content.price, content.hostingMonths);
    const sellerIncome = calculateSellerIncome(content.price, content.hostingMonths);
    const orderId = generateOrderId();

    if (!isSupabaseConfigured) {
      await new Promise(resolve => setTimeout(resolve, 500));

      const newOrder: Order = {
        id: orderId,
        contentId: content.id,
        contentTitle: content.title,
        buyerId,
        buyerEmail,
        sellerId: content.sellerId,
        price: content.price,
        commission,
        sellerIncome,
        paymentMethod: 'alipay',
        status: 'pending',
        accessKey: generateAccessKey(),
        buyerIP: '',
        createdAt: new Date(),
      };

      const updatedOrders = [newOrder, ...orders];
      saveOrders(updatedOrders);
      return newOrder;
    }

    // Supabase mode
    const newOrder = {
      id: orderId,
      content_id: content.id,
      content_title: content.title,
      buyer_id: buyerId,
      buyer_email: buyerEmail,
      seller_id: content.sellerId,
      price: content.price,
      commission,
      seller_income: sellerIncome,
      payment_method: 'alipay' as const,
      status: 'pending' as const,
      access_key: generateAccessKey(),
      buyer_ip: '',
    };

    const { data, error } = await supabase
      .from('orders')
      .insert(newOrder as any)
      .select()
      .single();

    if (error) {
      console.error('Create order error:', error);
      throw new Error('创建订单失败');
    }

    const order = mapDbOrderToOrder(data as DbOrder);
    setOrders(prev => [order, ...prev]);
    return order;
  }, [orders, saveOrders]);

  const processPayment = useCallback(async (
    orderId: string,
    paymentMethod: PaymentMethod,
    buyerIP: string
  ): Promise<boolean> => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return false;

    const success = Math.random() > 0.1;
    const now = new Date();

    if (!isSupabaseConfigured) {
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (success) {
        const updatedOrder = {
          ...order,
          paymentMethod,
          status: 'paid' as const,
          buyerIP,
          paidAt: now,
        };
        const updatedOrders = orders.map(o => o.id === orderId ? updatedOrder : o);
        saveOrders(updatedOrders);

        // Get content from localStorage
        const contents = JSON.parse(localStorage.getItem('contentvault_contents') || '[]');
        const content = contents.find((c: Content) => c.id === order.contentId);

        if (content) {
          // Create purchase record
          const newPurchase: PurchaseRecord = {
            id: `prc_${Date.now()}`,
            orderId: order.id,
            contentId: content.id,
            contentTitle: content.title,
            fileName: content.fileName,
            fileSize: content.fileSize,
            fileType: content.fileType,
            price: order.price,
            accessKey: order.accessKey,
            buyerIP,
            downloadCount: 0,
            purchasedAt: now,
            expiresAt: new Date(content.expiresAt),
            buyerId: order.buyerId,
          };
          const updatedPurchases = [newPurchase, ...purchases];
          savePurchases(updatedPurchases);

          // Create sale record
          const newSale: SaleRecord = {
            id: `sale_${Date.now()}`,
            orderId: order.id,
            contentId: content.id,
            contentTitle: content.title,
            buyerEmail: order.buyerEmail,
            price: order.price,
            commission: order.commission,
            netIncome: order.sellerIncome,
            soldAt: now,
            sellerId: order.sellerId,
          };
          const updatedSales = [newSale, ...sales];
          saveSales(updatedSales);

          // Update content sold copies
          const newSold = content.soldCopies + 1;
          const newStatus = newSold >= content.totalCopies ? 'sold_out' : content.status;
          const updatedContents = contents.map((c: Content) => 
            c.id === content.id ? { ...c, soldCopies: newSold, status: newStatus } : c
          );
          localStorage.setItem('contentvault_contents', JSON.stringify(updatedContents));
        }

        return true;
      } else {
        const updatedOrders = orders.map(o => o.id === orderId ? { ...o, status: 'failed' as const } : o);
        saveOrders(updatedOrders);
        return false;
      }
    }

    // Supabase mode
    if (success) {
      const { error: orderError } = await supabase
        .from('orders')
        .update({
          payment_method: paymentMethod,
          status: 'paid',
          buyer_ip: buyerIP,
          paid_at: now.toISOString(),
        } as any)
        .eq('id', orderId);

      if (orderError) {
        console.error('Update order error:', orderError);
        return false;
      }

      const { data: content } = await supabase
        .from('contents')
        .select('*')
        .eq('id', order.contentId)
        .single();

      if (content) {
        await supabase.from('purchases').insert({
          order_id: orderId,
          content_id: content.id,
          content_title: content.title,
          file_name: content.file_name,
          file_size: content.file_size,
          file_type: content.file_type,
          price: order.price,
          access_key: order.accessKey,
          buyer_ip: buyerIP,
          expires_at: content.expires_at,
          buyer_id: order.buyerId,
        } as any);

        await supabase.from('sales').insert({
          order_id: orderId,
          content_id: content.id,
          content_title: content.title,
          buyer_email: order.buyerEmail,
          price: order.price,
          commission: order.commission,
          net_income: order.sellerIncome,
          seller_id: order.sellerId,
        } as any);

        const newSold = (content as any).sold_copies + 1;
        const newStatus = newSold >= (content as any).total_copies ? 'sold_out' : (content as any).status;
        
        await supabase
          .from('contents')
          .update({ sold_copies: newSold, status: newStatus } as any)
          .eq('id', content.id);

        const { data: seller } = await supabase
          .from('profiles')
          .select('balance, total_earned')
          .eq('id', order.sellerId)
          .single();

        if (seller) {
          await supabase
            .from('profiles')
            .update({
              balance: (seller as any).balance + order.sellerIncome,
              total_earned: (seller as any).total_earned + order.sellerIncome,
            } as any)
            .eq('id', order.sellerId);
        }
      }

      setOrders(prev => prev.map(o => 
        o.id === orderId 
          ? { ...o, paymentMethod, status: 'paid', buyerIP, paidAt: now }
          : o
      ));

      return true;
    } else {
      await supabase.from('orders').update({ status: 'failed' } as any).eq('id', orderId);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'failed' } : o));
      return false;
    }
  }, [orders, purchases, sales, saveOrders, savePurchases, saveSales]);

  const getUserOrders = useCallback((userId: string): Order[] => {
    return orders
      .filter(o => o.buyerId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders]);

  const getUserPurchases = useCallback((userId: string): PurchaseRecord[] => {
    return purchases
      .filter(p => p.buyerId === userId)
      .sort((a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime());
  }, [purchases]);

  const getUserSales = useCallback((userId: string): SaleRecord[] => {
    return sales
      .filter(s => s.sellerId === userId)
      .sort((a, b) => new Date(b.soldAt).getTime() - new Date(a.soldAt).getTime());
  }, [sales]);

  const getOrderById = useCallback((orderId: string): Order | undefined => {
    return orders.find(o => o.id === orderId);
  }, [orders]);

  const recordDownload = useCallback(async (purchaseId: string) => {
    const purchase = purchases.find(p => p.id === purchaseId);
    if (!purchase) return;

    const now = new Date();

    if (!isSupabaseConfigured) {
      const updatedPurchases = purchases.map(p => 
        p.id === purchaseId 
          ? { ...p, downloadCount: p.downloadCount + 1, lastDownloadAt: now }
          : p
      );
      savePurchases(updatedPurchases);
      return;
    }

    const { error } = await supabase
      .from('purchases')
      .update({
        download_count: purchase.downloadCount + 1,
        last_download_at: now.toISOString(),
      } as any)
      .eq('id', purchaseId);

    if (!error) {
      setPurchases(prev => prev.map(p => 
        p.id === purchaseId 
          ? { ...p, downloadCount: p.downloadCount + 1, lastDownloadAt: now }
          : p
      ));
    }
  }, [purchases, savePurchases]);

  const verifyAccessKey = useCallback((contentId: string, accessKey: string): boolean => {
    const purchase = purchases.find(p => p.contentId === contentId && p.accessKey === accessKey);
    if (!purchase) return false;
    return new Date(purchase.expiresAt) >= new Date();
  }, [purchases]);

  const getPurchaseStats = useCallback((userId: string) => {
    const userPurchases = getUserPurchases(userId);
    const totalSpent = userPurchases.reduce((sum, p) => sum + p.price, 0);
    return { totalPurchases: userPurchases.length, totalSpent };
  }, [getUserPurchases]);

  const getSalesStats = useCallback((userId: string) => {
    const userSales = getUserSales(userId);
    const totalSales = userSales.length;
    const totalRevenue = userSales.reduce((sum, s) => sum + s.price, 0);
    const totalCommission = userSales.reduce((sum, s) => sum + s.commission, 0);
    const totalNetIncome = userSales.reduce((sum, s) => sum + s.netIncome, 0);
    
    return { totalSales, totalRevenue, totalCommission, totalNetIncome };
  }, [getUserSales]);

  return {
    orders,
    purchases,
    sales,
    isLoading,
    createOrder,
    processPayment,
    getUserOrders,
    getUserPurchases,
    getUserSales,
    getOrderById,
    recordDownload,
    verifyAccessKey,
    getPurchaseStats,
    getSalesStats,
  };
}

function mapDbOrderToOrder(db: DbOrder): Order {
  return {
    id: db.id,
    contentId: db.content_id,
    contentTitle: db.content_title,
    buyerId: db.buyer_id,
    buyerEmail: db.buyer_email,
    sellerId: db.seller_id,
    price: db.price,
    commission: db.commission,
    sellerIncome: db.seller_income,
    paymentMethod: db.payment_method,
    status: db.status,
    accessKey: db.access_key,
    buyerIP: db.buyer_ip,
    createdAt: new Date(db.created_at),
    paidAt: db.paid_at ? new Date(db.paid_at) : undefined,
  };
}

function mapDbPurchaseToPurchase(db: DbPurchase): PurchaseRecord {
  return {
    id: db.id,
    orderId: db.order_id,
    contentId: db.content_id,
    contentTitle: db.content_title,
    fileName: db.file_name,
    fileSize: db.file_size,
    fileType: db.file_type,
    price: db.price,
    accessKey: db.access_key,
    buyerIP: db.buyer_ip,
    downloadCount: db.download_count,
    lastDownloadAt: db.last_download_at ? new Date(db.last_download_at) : undefined,
    purchasedAt: new Date(db.purchased_at),
    expiresAt: new Date(db.expires_at),
    buyerId: db.buyer_id,
  };
}

function mapDbSaleToSale(db: DbSale): SaleRecord {
  return {
    id: db.id,
    orderId: db.order_id,
    contentId: db.content_id,
    contentTitle: db.content_title,
    buyerEmail: db.buyer_email,
    price: db.price,
    commission: db.commission,
    netIncome: db.net_income,
    soldAt: new Date(db.sold_at),
    sellerId: db.seller_id,
  };
}
