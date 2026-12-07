'use client';

import Link from 'next/link';
import AuthModal from '@/components/AuthModal';
import FloatingHearts from '@/components/FloatingHearts';

export default function LoginPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--ivory-base)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      <FloatingHearts />

      {/* Topbar */}
      <header
        style={{
          padding: '20px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
            fontFamily: 'var(--font-serif)',
            fontSize: '1.3rem',
            fontWeight: 700,
            color: 'var(--ruby-primary)',
          }}
        >
          <i className="fa-solid fa-rings-wedding" style={{ color: 'var(--gold-primary)' }} />
          <span>Thiệp Cưới Online</span>
        </Link>

        <Link
          href="/"
          className="tool-btn"
          style={{ width: 'auto', padding: '0 16px', borderRadius: '20px', fontSize: '0.82rem', textDecoration: 'none' }}
        >
          <i className="fa-solid fa-arrow-left" style={{ marginRight: '6px' }} /> Về Trang Chủ
        </Link>
      </header>

      {/* Main Container with Embedded Login Card */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <AuthModal isOpen={true} onClose={() => {}} />
      </main>

      {/* Footer */}
      <footer
        style={{
          padding: '20px',
          textAlign: 'center',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div>© 2026 Thiệp Cưới Online. Phát triển theo phong cách CineLove.</div>
      </footer>
    </div>
  );
}
