'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ClientUser, getStoredUser, setStoredUser } from '@/lib/auth';

interface AuthContextType {
  user: ClientUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  isProfileModalOpen: boolean;
  openProfileModal: () => void;
  closeProfileModal: () => void;
  isSocialPickerOpen: boolean;
  socialPickerProvider: 'google' | 'facebook' | null;
  socialPickerAction: 'login' | 'link';
  openSocialPicker: (provider: 'google' | 'facebook', action?: 'login' | 'link') => void;
  closeSocialPicker: () => void;
  loginWithEmail: (email: string, pass: string) => Promise<ClientUser>;
  registerWithEmail: (
    name: string,
    email: string,
    pass: string,
    phone?: string
  ) => Promise<ClientUser>;
  loginWithSocial: (data: {
    provider: 'google' | 'facebook';
    providerId: string;
    email?: string;
    name?: string;
    avatar?: string;
  }) => Promise<ClientUser>;
  linkSocial: (data: {
    provider: 'google' | 'facebook';
    providerId: string;
    email?: string;
    name?: string;
    avatar?: string;
  }) => Promise<ClientUser>;
  unlinkSocial: (provider: 'google' | 'facebook') => Promise<ClientUser>;
  updateProfile: (data: {
    name?: string;
    phone?: string;
    image?: string;
  }) => Promise<ClientUser>;
  changePassword: (newPass: string, currentPass?: string) => Promise<void>;
  loginWithGoogle: (action?: 'login' | 'link') => void;
  loginWithFacebook: (action?: 'login' | 'link') => void;
  switchUser: (targetUser: ClientUser) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSocialPickerOpen, setIsSocialPickerOpen] = useState(false);
  const [socialPickerProvider, setSocialPickerProvider] = useState<'google' | 'facebook' | null>(null);
  const [socialPickerAction, setSocialPickerAction] = useState<'login' | 'link'>('login');

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        // Server là nguồn sự thật: không có phiên hợp lệ thì xoá user lưu ở trình duyệt
        setUser(data.user || null);
        setStoredUser(data.user || null);
        setIsLoading(false);
        return;
      }
    } catch (err) {
      console.warn('Session check fallback to local storage:', err);
    }

    const saved = getStoredUser();
    if (saved) {
      setUser(saved);
    } else {
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => setIsAuthModalOpen(false);

  const openProfileModal = () => setIsProfileModalOpen(true);
  const closeProfileModal = () => setIsProfileModalOpen(false);

  const openSocialPicker = (
    provider: 'google' | 'facebook',
    action: 'login' | 'link' = 'login'
  ) => {
    setSocialPickerProvider(provider);
    setSocialPickerAction(action);
    setIsSocialPickerOpen(true);
  };

  const closeSocialPicker = () => {
    setIsSocialPickerOpen(false);
    setSocialPickerProvider(null);
  };

  const loginWithGoogle = (action: 'login' | 'link' = 'login') => {
    const returnTo = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/'; // giữ cả tham số (mẫu, gói) để đăng nhập xong quay lại đúng chỗ
    const userId = user?.id || '';
    window.location.href = `/api/auth/google?returnTo=${encodeURIComponent(
      returnTo
    )}&action=${action}&userId=${encodeURIComponent(userId)}`;
  };

  const loginWithFacebook = (action: 'login' | 'link' = 'login') => {
    const returnTo = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/'; // giữ cả tham số (mẫu, gói) để đăng nhập xong quay lại đúng chỗ
    const userId = user?.id || '';
    window.location.href = `/api/auth/facebook?returnTo=${encodeURIComponent(
      returnTo
    )}&action=${action}&userId=${encodeURIComponent(userId)}`;
  };

  const loginWithEmail = async (email: string, pass: string): Promise<ClientUser> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Đăng nhập không thành công.');
      }

      setUser(data.user);
      setStoredUser(data.user);
      setIsAuthModalOpen(false);
      return data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const registerWithEmail = async (
    name: string,
    email: string,
    pass: string,
    phone?: string
  ): Promise<ClientUser> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: pass, phone }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Đăng ký không thành công.');
      }

      setUser(data.user);
      setStoredUser(data.user);
      setIsAuthModalOpen(false);
      return data.user;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithSocial = async (data: {
    provider: 'google' | 'facebook';
    providerId: string;
    email?: string;
    name?: string;
    avatar?: string;
  }): Promise<ClientUser> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/social-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        throw new Error(resData.message || 'Đăng nhập mạng xã hội thất bại.');
      }

      setUser(resData.user);
      setStoredUser(resData.user);
      setIsAuthModalOpen(false);
      closeSocialPicker();
      return resData.user;
    } finally {
      setIsLoading(false);
    }
  };

  const linkSocial = async (data: {
    provider: 'google' | 'facebook';
    providerId: string;
    email?: string;
    name?: string;
    avatar?: string;
  }): Promise<ClientUser> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        throw new Error(resData.message || 'Liên kết tài khoản thất bại.');
      }

      setUser(resData.user);
      setStoredUser(resData.user);
      closeSocialPicker();
      return resData.user;
    } finally {
      setIsLoading(false);
    }
  };

  const unlinkSocial = async (provider: 'google' | 'facebook'): Promise<ClientUser> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/unlink', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider }),
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        throw new Error(resData.message || 'Hủy liên kết thất bại.');
      }

      setUser(resData.user);
      setStoredUser(resData.user);
      return resData.user;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (data: {
    name?: string;
    phone?: string;
    image?: string;
  }): Promise<ClientUser> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const resData = await res.json();
      if (!res.ok || !resData.success) {
        throw new Error(resData.message || 'Cập nhật hồ sơ thất bại.');
      }

      setUser(resData.user);
      setStoredUser(resData.user);
      return resData.user;
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (newPass: string, currentPass?: string): Promise<void> => {
    const res = await fetch('/api/auth/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: currentPass, newPassword: newPass }),
    });

    const resData = await res.json();
    if (!res.ok || !resData.success) {
      throw new Error(resData.message || 'Cập nhật mật khẩu thất bại.');
    }
    await refreshSession();
  };

  const switchUser = async (targetUser: ClientUser): Promise<void> => {
    // Chuyển nhanh giữa tài khoản demo — chỉ hoạt động khi server bật chế độ demo
    try {
      const res = await fetch('/api/auth/social-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: targetUser.linkedAccounts[0]?.provider || 'email',
          providerId: targetUser.linkedAccounts[0]?.providerId || targetUser.id,
          email: targetUser.email,
          name: targetUser.name,
          avatar: targetUser.image,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Không thể chuyển tài khoản.');
      }
      setUser(data.user);
      setStoredUser(data.user);
    } catch (err) {
      console.warn('switchUser failed:', err);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/session', { method: 'DELETE' });
    } catch {
      // ignore
    }
    setUser(null);
    setStoredUser(null);
    setIsProfileModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        isProfileModalOpen,
        openProfileModal,
        closeProfileModal,
        isSocialPickerOpen,
        socialPickerProvider,
        socialPickerAction,
        openSocialPicker,
        closeSocialPicker,
        loginWithGoogle,
        loginWithFacebook,
        loginWithEmail,
        registerWithEmail,
        loginWithSocial,
        linkSocial,
        unlinkSocial,
        updateProfile,
        changePassword,
        switchUser,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
