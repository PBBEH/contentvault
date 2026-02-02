import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/supabase/client';
import type { User } from '@/types';

// Mock user storage for fallback mode
const STORAGE_KEY = 'contentvault_user';
const USERS_KEY = 'contentvault_users';

const createMockUser = (email: string, username: string): User => ({
  id: `user_${Date.now()}`,
  email,
  username,
  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
  balance: 0,
  totalEarned: 0,
  createdAt: new Date(),
  updatedAt: new Date(),
});

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize
  useEffect(() => {
    const initAuth = async () => {
      if (!isSupabaseConfigured) {
        // Fallback to localStorage
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            setUser({
              ...parsed,
              createdAt: new Date(parsed.createdAt),
              updatedAt: new Date(parsed.updatedAt),
            });
          } catch {
            localStorage.removeItem(STORAGE_KEY);
          }
        }
        setIsLoading(false);
        return;
      }

      // Supabase mode
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        
        if (profile) {
          setUser({
            id: profile.id,
            email: profile.email,
            username: profile.username,
            avatar: profile.avatar || undefined,
            balance: profile.balance,
            totalEarned: profile.total_earned,
            createdAt: new Date(profile.created_at),
            updatedAt: new Date(profile.updated_at),
          });
        }
      }
      setIsLoading(false);
    };

    initAuth();

    if (isSupabaseConfigured) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event: string, session: { user: { id: string } } | null) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          
          if (profile) {
            setUser({
              id: profile.id,
              email: profile.email,
              username: profile.username,
              avatar: profile.avatar || undefined,
              balance: profile.balance,
              totalEarned: profile.total_earned,
              createdAt: new Date(profile.created_at),
              updatedAt: new Date(profile.updated_at),
            });
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
      });

      return () => subscription.unsubscribe();
    }
  }, []);

  const saveUser = useCallback((userData: User | null) => {
    if (userData) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    setUser(userData);
  }, []);

  const register = useCallback(async (email: string, username: string, password: string): Promise<boolean> => {
    if (!isSupabaseConfigured) {
      // Mock mode
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const existingUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      if (existingUsers.some((u: User) => u.email === email)) {
        return false;
      }
      
      const newUser = createMockUser(email, username);
      existingUsers.push(newUser);
      localStorage.setItem(USERS_KEY, JSON.stringify(existingUsers));
      
      saveUser(newUser);
      return true;
    }

    // Supabase mode
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username } },
      });
      return !!data.user && !error;
    } catch {
      return false;
    }
  }, [saveUser]);

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    if (!isSupabaseConfigured) {
      // Mock mode
      await new Promise(resolve => setTimeout(resolve, 800));
      
      if (email === 'demo@example.com' && password === 'demo123') {
        const demoUser = createMockUser(email, '演示用户');
        demoUser.balance = 1250.50;
        demoUser.totalEarned = 3450.00;
        saveUser(demoUser);
        return true;
      }
      
      const existingUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const found = existingUsers.find((u: User) => u.email === email);
      
      if (found) {
        saveUser({
          ...found,
          createdAt: new Date(found.createdAt),
          updatedAt: new Date(found.updatedAt),
        });
        return true;
      }
      return false;
    }

    // Supabase mode
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      return !!data.user && !error;
    } catch {
      return false;
    }
  }, [saveUser]);

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    saveUser(null);
  }, [saveUser]);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    if (!user) return;

    if (!isSupabaseConfigured) {
      const updated = { ...user, ...updates, updatedAt: new Date() };
      saveUser(updated);
      return;
    }

    const dbUpdates: Record<string, unknown> = {};
    if (updates.username !== undefined) dbUpdates.username = updates.username;
    if (updates.avatar !== undefined) dbUpdates.avatar = updates.avatar;
    if (updates.balance !== undefined) dbUpdates.balance = updates.balance;
    if (updates.totalEarned !== undefined) dbUpdates.total_earned = updates.totalEarned;

    const { error } = await supabase
      .from('profiles')
      .update(dbUpdates as any)
      .eq('id', user.id);

    if (!error) {
      setUser({ ...user, ...updates, updatedAt: new Date() });
    }
  }, [user, saveUser]);

  const addBalance = useCallback(async (amount: number) => {
    if (!user) return;

    const newBalance = user.balance + amount;
    const newTotalEarned = user.totalEarned + amount;

    if (!isSupabaseConfigured) {
      setUser({ ...user, balance: newBalance, totalEarned: newTotalEarned, updatedAt: new Date() });
      return;
    }

    const { error } = await supabase
      .from('profiles')
      .update({ balance: newBalance, total_earned: newTotalEarned } as any)
      .eq('id', user.id);

    if (!error) {
      setUser({ ...user, balance: newBalance, totalEarned: newTotalEarned, updatedAt: new Date() });
    }
  }, [user]);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    updateUser,
    addBalance,
  };
}
