import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured, type DbContent } from '@/supabase/client';
import type { Content, UploadContentRequest, ContentFilters, ContentStatus } from '@/types';
import { generateAccessKey } from '@/lib/utils';

// Mock data storage
const STORAGE_KEY = 'contentvault_contents';

const generateMockContents = (): Content[] => {
  const now = new Date();
  return [
    {
      id: 'cnt_001',
      sellerId: 'user_001',
      sellerName: '设计师小王',
      sellerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=designer',
      title: '2024年UI设计资源包',
      description: '包含1000+图标、50套界面模板、20套配色方案，适用于各种设计项目。',
      fileName: 'UI_Resources_2024.zip',
      fileSize: 1024 * 1024 * 150,
      fileType: 'application/zip',
      price: 99.00,
      originalPrice: 99.00,
      hostingMonths: 12,
      totalCopies: 100,
      soldCopies: 67,
      status: 'active',
      accessKey: generateAccessKey(),
      allowedIPs: [],
      createdAt: new Date('2024-01-15'),
      expiresAt: new Date(now.getFullYear() + 1, 0, 15),
      downloads: 234,
    },
    {
      id: 'cnt_002',
      sellerId: 'user_002',
      sellerName: '摄影大师',
      sellerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=photographer',
      title: '专业风光摄影教程',
      description: '从入门到精通，包含50节视频课程，附赠RAW原片练习素材。',
      fileName: 'Photography_Masterclass.zip',
      fileSize: 1024 * 1024 * 2500,
      fileType: 'application/zip',
      price: 299.00,
      originalPrice: 299.00,
      hostingMonths: 6,
      totalCopies: 50,
      soldCopies: 23,
      status: 'active',
      accessKey: generateAccessKey(),
      allowedIPs: [],
      createdAt: new Date('2024-02-01'),
      expiresAt: new Date(now.getFullYear(), 7, 1),
      downloads: 89,
    },
    {
      id: 'cnt_003',
      sellerId: 'user_003',
      sellerName: '编程导师',
      sellerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=coder',
      title: 'React全栈开发实战源码',
      description: '完整的企业级项目源码，包含前端、后端、数据库设计，详细文档说明。',
      fileName: 'React_Fullstack_Project.zip',
      fileSize: 1024 * 1024 * 80,
      fileType: 'application/zip',
      price: 199.00,
      originalPrice: 199.00,
      hostingMonths: 3,
      totalCopies: 30,
      soldCopies: 30,
      status: 'sold_out',
      accessKey: generateAccessKey(),
      allowedIPs: [],
      createdAt: new Date('2024-01-20'),
      expiresAt: new Date(now.getFullYear(), 3, 20),
      downloads: 156,
    },
  ];
};

const getStoredContents = (): Content[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return parsed.map((c: Content) => ({
        ...c,
        createdAt: new Date(c.createdAt),
        expiresAt: new Date(c.expiresAt),
      }));
    } catch {
      return generateMockContents();
    }
  }
  const mockContents = generateMockContents();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(mockContents));
  return mockContents;
};

export function useContent() {
  const [contents, setContents] = useState<Content[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadContents = async () => {
      setIsLoading(true);
      
      if (!isSupabaseConfigured) {
        // Mock mode
        setContents(getStoredContents());
        setIsLoading(false);
        return;
      }

      // Supabase mode
      const { data, error } = await supabase
        .from('contents')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setContents(data.map(mapDbContentToContent));
      }
      setIsLoading(false);
    };

    loadContents();

    if (isSupabaseConfigured) {
      const subscription = supabase
        .channel('contents_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'contents' }, (payload: { eventType: string; new: DbContent; old: { id: string } }) => {
          if (payload.eventType === 'INSERT') {
            setContents(prev => [mapDbContentToContent(payload.new as DbContent), ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setContents(prev => prev.map(c => 
              c.id === payload.new.id ? mapDbContentToContent(payload.new as DbContent) : c
            ));
          } else if (payload.eventType === 'DELETE') {
            setContents(prev => prev.filter(c => c.id !== payload.old.id));
          }
        })
        .subscribe();

      return () => { subscription.unsubscribe(); };
    }
  }, []);

  const saveContents = useCallback((newContents: Content[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newContents));
    setContents(newContents);
  }, []);

  const getAllContents = useCallback((filters?: ContentFilters): Content[] => {
    let result = [...contents];
    
    if (filters) {
      if (filters.minPrice !== undefined) {
        result = result.filter(c => c.price >= filters.minPrice!);
      }
      if (filters.maxPrice !== undefined) {
        result = result.filter(c => c.price <= filters.maxPrice!);
      }
      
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
    }
    
    return result.filter(c => c.status === 'active');
  }, [contents]);

  const getContentById = useCallback((id: string): Content | undefined => {
    return contents.find(c => c.id === id);
  }, [contents]);

  const getUserContents = useCallback((userId: string): Content[] => {
    return contents.filter(c => c.sellerId === userId);
  }, [contents]);

  const uploadContent = useCallback(async (
    userId: string,
    userName: string,
    userAvatar: string | undefined,
    data: UploadContentRequest
  ): Promise<Content> => {
    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setMonth(expiresAt.getMonth() + data.hostingMonths);
    
    if (!isSupabaseConfigured) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newContent: Content = {
        id: `cnt_${Date.now()}`,
        sellerId: userId,
        sellerName: userName,
        sellerAvatar: userAvatar,
        title: data.title,
        description: data.description,
        fileName: data.file.name,
        fileSize: data.file.size,
        fileType: data.file.type,
        price: data.price,
        originalPrice: data.price,
        hostingMonths: data.hostingMonths,
        totalCopies: data.totalCopies,
        soldCopies: 0,
        status: 'active',
        accessKey: generateAccessKey(),
        allowedIPs: [],
        createdAt: now,
        expiresAt,
        downloads: 0,
      };
      
      const updatedContents = [newContent, ...contents];
      saveContents(updatedContents);
      return newContent;
    }

    // Supabase mode
    const newContent = {
      seller_id: userId,
      seller_name: userName,
      seller_avatar: userAvatar || null,
      title: data.title,
      description: data.description,
      file_name: data.file.name,
      file_size: data.file.size,
      file_type: data.file.type,
      price: data.price,
      original_price: data.price,
      hosting_months: data.hostingMonths,
      total_copies: data.totalCopies,
      sold_copies: 0,
      status: 'active' as const,
      access_key: generateAccessKey(),
      allowed_ips: [],
      expires_at: expiresAt.toISOString(),
      downloads: 0,
    };

    const { data: inserted, error } = await supabase
      .from('contents')
      .insert(newContent as any)
      .select()
      .single();

    if (error) {
      console.error('Upload error:', error);
      throw new Error('上传失败');
    }

    return mapDbContentToContent(inserted as DbContent);
  }, [contents, saveContents]);

  const updateContentStatus = useCallback(async (contentId: string, status: ContentStatus) => {
    if (!isSupabaseConfigured) {
      const updatedContents = contents.map(c => c.id === contentId ? { ...c, status } : c);
      saveContents(updatedContents);
      return;
    }

    const { error } = await supabase
      .from('contents')
      .update({ status } as any)
      .eq('id', contentId);

    if (!error) {
      setContents(prev => prev.map(c => c.id === contentId ? { ...c, status } : c));
    }
  }, [contents, saveContents]);

  const incrementSoldCopies = useCallback(async (contentId: string) => {
    const content = contents.find(c => c.id === contentId);
    if (!content) return;

    const newSold = content.soldCopies + 1;
    const newStatus: ContentStatus = newSold >= content.totalCopies ? 'sold_out' : content.status;

    if (!isSupabaseConfigured) {
      const updatedContents = contents.map(c => c.id === contentId ? { ...c, soldCopies: newSold, status: newStatus } : c);
      saveContents(updatedContents);
      return;
    }

    const { error } = await supabase
      .from('contents')
      .update({ sold_copies: newSold, status: newStatus } as any)
      .eq('id', contentId);

    if (!error) {
      setContents(prev => prev.map(c => c.id === contentId ? { ...c, soldCopies: newSold, status: newStatus } : c));
    }
  }, [contents, saveContents]);

  const incrementDownloads = useCallback(async (contentId: string) => {
    const content = contents.find(c => c.id === contentId);
    if (!content) return;

    if (!isSupabaseConfigured) {
      const updatedContents = contents.map(c => c.id === contentId ? { ...c, downloads: c.downloads + 1 } : c);
      saveContents(updatedContents);
      return;
    }

    const { error } = await supabase
      .from('contents')
      .update({ downloads: content.downloads + 1 } as any)
      .eq('id', contentId);

    if (!error) {
      setContents(prev => prev.map(c => c.id === contentId ? { ...c, downloads: c.downloads + 1 } : c));
    }
  }, [contents, saveContents]);

  const addAllowedIP = useCallback(async (contentId: string, ip: string) => {
    const content = contents.find(c => c.id === contentId);
    if (!content) return;

    const newAllowedIPs = [...content.allowedIPs, ip];

    if (!isSupabaseConfigured) {
      const updatedContents = contents.map(c => c.id === contentId ? { ...c, allowedIPs: newAllowedIPs } : c);
      saveContents(updatedContents);
      return;
    }

    const { error } = await supabase
      .from('contents')
      .update({ allowed_ips: newAllowedIPs } as any)
      .eq('id', contentId);

    if (!error) {
      setContents(prev => prev.map(c => c.id === contentId ? { ...c, allowedIPs: newAllowedIPs } : c));
    }
  }, [contents, saveContents]);

  const checkExpired = useCallback(async () => {
    if (!isSupabaseConfigured) {
      const now = new Date();
      const updatedContents = contents.map(c => {
        if (new Date(c.expiresAt) < now && c.status === 'active') {
          return { ...c, status: 'expired' as ContentStatus };
        }
        return c;
      });
      saveContents(updatedContents);
      return;
    }

    const now = new Date().toISOString();
    const { error } = await supabase
      .from('contents')
      .update({ status: 'expired' } as any)
      .lt('expires_at', now)
      .eq('status', 'active');

    if (!error) {
      setContents(prev => prev.map(c => {
        if (new Date(c.expiresAt) < new Date() && c.status === 'active') {
          return { ...c, status: 'expired' as ContentStatus };
        }
        return c;
      }));
    }
  }, [contents, saveContents]);

  return {
    contents,
    isLoading,
    getAllContents,
    getContentById,
    getUserContents,
    uploadContent,
    updateContentStatus,
    incrementSoldCopies,
    incrementDownloads,
    addAllowedIP,
    checkExpired,
  };
}

function mapDbContentToContent(db: DbContent): Content {
  return {
    id: db.id,
    sellerId: db.seller_id,
    sellerName: db.seller_name,
    sellerAvatar: db.seller_avatar || undefined,
    title: db.title,
    description: db.description,
    fileName: db.file_name,
    fileSize: db.file_size,
    fileType: db.file_type,
    price: db.price,
    originalPrice: db.original_price,
    hostingMonths: db.hosting_months as 1 | 3 | 6 | 12,
    totalCopies: db.total_copies,
    soldCopies: db.sold_copies,
    status: db.status,
    accessKey: db.access_key,
    allowedIPs: db.allowed_ips || [],
    createdAt: new Date(db.created_at),
    expiresAt: new Date(db.expires_at),
    downloads: db.downloads,
  };
}
