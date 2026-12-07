'use client';

import { AuthProvider } from '@/context/AuthContext';
import AuthModal from '@/components/AuthModal';
import SocialAuthModal from '@/components/SocialAuthModal';
import AccountModal from '@/components/AccountModal';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <AuthModal />
      <SocialAuthModal />
      <AccountModal />
    </AuthProvider>
  );
}
