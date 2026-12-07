'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { THEMES_CATALOG } from '@/lib/defaultData';
import { WeddingTheme, WeddingConfig } from '@/lib/types';
import { getWeddingConfig, saveWeddingConfig } from '@/lib/firebaseService';
import { renderInvitation, templateIdOf } from '@/lib/templates';
import WeddingInvitationApp from '@/components/WeddingInvitationApp';
import { getErrorMessage } from '@/lib/errors';

function PreviewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const themeId = searchParams.get('theme') || 'song-hy-v2-do';
  const slug = searchParams.get('slug') || 'manhdung-maichi-2026';
  const mode = searchParams.get('mode'); // 'custom' | 'native'

  const [theme, setTheme] = useState<WeddingTheme | null>(null);
  const [weddingConfig, setWeddingConfig] = useState<WeddingConfig | null>(null);
  const [customHtml, setCustomHtml] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [previewViewMode, setPreviewViewMode] = useState<'template' | 'app'>('template');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    async function loadData() {
      // 1. Tải cấu hình đám cưới hiện tại
      try {
        const cfg = await getWeddingConfig(slug);
        setWeddingConfig(cfg);
      } catch (err) {
        console.warn('Lỗi tải wedding config:', err);
      }

      const found = THEMES_CATALOG.find((t) => t.id === themeId) || THEMES_CATALOG[0];
      setTheme(found);
      if (found.customHtml) setCustomHtml(found.customHtml);
    }

    loadData();
  }, [themeId, slug, mode]);

  // Áp dụng template này vào thiệp cưới thực tế
  const handleApplyToWedding = async () => {
    if (!weddingConfig) return;
    setIsApplying(true);
    try {
      let updatedConfig: WeddingConfig;

      // Gắn mẫu đang xem; HTML được dựng lại từ thông tin cặp đôi mỗi lần mở thiệp
      const id = templateIdOf(theme?.id || themeId);
      updatedConfig = {
        ...weddingConfig,
        theme: id,
        customAiHtml: renderInvitation({ ...weddingConfig, theme: id }, 'Quý Khách'),
        customAiPrompt: theme?.name || id,
      };

      await saveWeddingConfig(slug, updatedConfig);
      showToast('🎉 Đã áp dụng giao diện thành công cho thiệp cưới!');
      setTimeout(() => {
        router.push(`/${encodeURIComponent(slug)}?mode=manage`);
      }, 800);
    } catch (err) {
      alert('Lỗi khi áp dụng giao diện: ' + getErrorMessage(err, 'Thất bại'));
      setIsApplying(false);
    }
  };

  // Tạo HTML hiển thị với thông tin thật nếu có
  const displayHtml = React.useMemo(() => {
    if (!theme) return null;
    if (weddingConfig) {
      return renderInvitation({ ...weddingConfig, theme: theme.id }, 'Quý Khách');
    }
    return customHtml || theme.customHtml || null;
  }, [theme, customHtml, themeId, weddingConfig]);

  return (
    <div style={{ position: 'relative', minHeight: '100vh', background: '#18181b', color: '#fff' }}>
      {/* THANH ĐIỀU HƯỚNG VÀ HÀNH ĐỘNG CỐ ĐỊNH PHÍA TRÊN (ACTION BAR) */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 99999,
          background: 'rgba(24, 24, 27, 0.95)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(212, 175, 55, 0.4)',
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
        }}
      >
        {/* Thông tin Theme đang xem */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Link
            href="/admin"
            style={{
              color: '#d4af37',
              textDecoration: 'none',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.08)',
              fontWeight: 600,
            }}
          >
            <i className="fa-solid fa-arrow-left" /> Quay lại Quản trị
          </Link>

          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fef08a' }}>
              👁️ Đang xem trước: {theme?.name || 'Mẫu Thiệp Cưới'}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>
              Đường dẫn chuẩn: <code>/preview?theme={themeId}&slug={slug}</code>
            </div>
          </div>
        </div>

        {/* CÁC NÚT HÀNH ĐỘNG CHÍNH */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Nút chuyển đổi giao diện xem */}
          {displayHtml && (
            <div
              style={{
                display: 'flex',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '20px',
                padding: '2px',
                border: '1px solid rgba(255, 255, 255, 0.15)',
              }}
            >
              <button
                type="button"
                onClick={() => setPreviewViewMode('template')}
                style={{
                  background: previewViewMode === 'template' ? '#d4af37' : 'transparent',
                  color: previewViewMode === 'template' ? '#1c1917' : '#fff',
                  border: 'none',
                  borderRadius: '16px',
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                Mẫu Standalone
              </button>
              <button
                type="button"
                onClick={() => setPreviewViewMode('app')}
                style={{
                  background: previewViewMode === 'app' ? '#d4af37' : 'transparent',
                  color: previewViewMode === 'app' ? '#1c1917' : '#fff',
                  border: 'none',
                  borderRadius: '16px',
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                Giao Diện Đầy Đủ Nút Action
              </button>
            </div>
          )}

          {/* NÚT ÁP DỤNG VÀO THIỆP CƯỚI */}
          <button
            type="button"
            onClick={handleApplyToWedding}
            disabled={isApplying}
            style={{
              background: 'linear-gradient(135deg, #e11d48 0%, #be123c 100%)',
              color: '#ffffff',
              border: '1.5px solid #fda4af',
              borderRadius: '20px',
              padding: '8px 20px',
              fontSize: '0.86rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 14px rgba(225, 29, 72, 0.4)',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
          >
            <i className="fa-solid fa-wand-magic-sparkles" />
            {isApplying ? 'Đang áp dụng...' : 'Áp Dụng Cho Thiệp Cưới'}
          </button>

          {/* Nút xem trực tiếp trang chủ */}
          <Link
            href={`/${encodeURIComponent(slug)}`}
            target="_blank"
            style={{
              color: '#e4e4e7',
              textDecoration: 'none',
              fontSize: '0.82rem',
              padding: '8px 14px',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.12)',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <i className="fa-solid fa-arrow-up-right-from-square" /> Xem Trang Chủ
          </Link>
        </div>
      </header>

      {/* TOAST THÔNG BÁO */}
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '30px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 100000,
            background: 'linear-gradient(135deg, #15803d, #166534)',
            color: '#fff',
            padding: '12px 24px',
            borderRadius: '25px',
            fontWeight: 700,
            boxShadow: '0 8px 25px rgba(0,0,0,0.5)',
            border: '1px solid #86efac',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* VÙNG HIỂN THỊ NỘI DUNG XEM TRƯỚC */}
      <div style={{ paddingTop: '64px', width: '100%', minHeight: 'calc(100vh - 64px)' }}>
        {previewViewMode === 'template' && displayHtml ? (
          <iframe
            title="Preview Template"
            srcDoc={displayHtml}
            style={{
              width: '100%',
              height: 'calc(100vh - 64px)',
              border: 'none',
              display: 'block',
              background: '#fff',
            }}
          />
        ) : weddingConfig ? (
          <div style={{ width: '100%' }}>
            <WeddingInvitationApp
              initialConfig={{
                ...weddingConfig,
                theme: themeId,
                customAiHtml: undefined,
              }}
              guestName="Khách Quý"
              themeParam={themeId}
              weddingId={slug}
            />
          </div>
        ) : (
          <div style={{ padding: '60px 20px', textAlign: 'center', color: '#a1a1aa' }}>
            <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', marginBottom: '16px' }} />
            <div>Đang tải nội dung xem trước...</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PreviewPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#18181b', color: '#fff' }}>
          Đang tải trang xem trước...
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}

