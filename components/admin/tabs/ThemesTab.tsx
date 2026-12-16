'use client';

import React from 'react';
import { THEMES_CATALOG } from '@/lib/defaultData';
import { WeddingConfig, WeddingTheme } from '@/lib/types';
import { TEMPLATE_TONES, toneOf } from '@/lib/templates/ids';
import { CustomCssPanel } from '@/components/admin/CustomCssPanel';
import { WishChatToggle } from '@/components/admin/WishChatToggle';

export interface ThemesTabProps {
  config: WeddingConfig;
  onSelectTheme: (themeId: string, customHtml?: string, tone?: string) => void;
  onApplyCustomAiHtml?: (html: string, prompt: string) => Promise<void>;
  onSaveCustomCss?: (css: string) => Promise<void>;
  onToggleWishChat?: (hide: boolean) => Promise<void>;
  activeWeddingSlug: string;
}

export const ThemesTab: React.FC<ThemesTabProps> = ({
  config,
  onSelectTheme,
  onApplyCustomAiHtml,
  onSaveCustomCss,
  onToggleWishChat,
}) => {
  const themesList: WeddingTheme[] = THEMES_CATALOG;

  // Áp dụng Theme đã chọn (hỗ trợ cả theme HTML tùy chỉnh và theme chuẩn theo id)
  const handleApplyTheme = async (theme: WeddingTheme) => {
    if (theme.customHtml && onApplyCustomAiHtml) {
      await onApplyCustomAiHtml(theme.customHtml, theme.name);
    }
    onSelectTheme(theme.id, theme.customHtml);
  };

  // Xem trước mẫu bằng bản xem thử ở trang chủ (thiệp dựng trên máy chủ, có chọn tông màu)
  const handlePreviewTheme = (theme: WeddingTheme) => {
    window.open(`/?template=${encodeURIComponent(theme.id)}`, '_blank', 'noopener');
  };

  return (
    <div>
      <div className="section-heading" style={{ textAlign: 'left', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span className="section-tag">
            <i className="fa-solid fa-palette" /> Kho Giao Diện ({themesList.length} Mẫu)
          </span>
        </div>
        <h2 className="section-title" style={{ fontSize: '1.5rem', marginTop: '8px' }}>
          Mẫu Thiệp Cưới
        </h2>
        <p className="section-subtitle" style={{ margin: '0' }}>
          Bấm &ldquo;Áp Dụng Mẫu Này&rdquo; để gắn mẫu vào thiệp đang chọn.
        </p>
      </div>

      {onToggleWishChat && <WishChatToggle hidden={!!config.hideWishChat} onToggle={onToggleWishChat} />}
      {onSaveCustomCss && <CustomCssPanel config={config} onSave={onSaveCustomCss} />}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
          gap: '20px',
        }}
      >
        {themesList.map((t) => {
          const isSelected =
            config.theme === t.id ||
            (t.isCustom && Boolean(t.customHtml) && config.customAiHtml === t.customHtml);

          return (
            <div
              key={t.id}
              style={{
                border: isSelected
                  ? '2px solid var(--ruby-primary, var(--a-accent))'
                  : t.isCustom
                  ? '1.5px solid var(--a-info-line)'
                  : '1px solid var(--border-gold, var(--a-line))',
                borderRadius: 'var(--a-radius-lg)',
                padding: '20px',
                background: isSelected
                  ? 'var(--a-accent-soft)'
                  : t.isCustom
                  ? 'var(--a-card)'
                  : 'var(--a-card)',
                boxShadow: isSelected
                  ? '0 8px 25px var(--a-accent-soft)'
                  : t.isCustom
                  ? '0 4px 15px rgba(109, 40, 217, 0.08)'
                  : 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
              }}
            >
              <div>
                {/* Header Card: Badge & Action */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span
                    className="theme-badge-style"
                    style={
                      t.isCustom
                        ? {
                            background: 'var(--a-info-soft)',
                            color: 'var(--a-info)',
                            border: '1px solid var(--a-info-line)',
                          }
                        : undefined
                    }
                  >
                    <i className={t.icon || 'fa-solid fa-palette'} /> {t.badge}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isSelected && (
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--ruby-primary, var(--a-accent))' }}>
                        <i className="fa-solid fa-circle-check" /> Đang Áp Dụng
                      </span>
                    )}

                  </div>
                </div>

                {/* Thumbnail nếu có previewImage */}
                {t.previewImage && (
                  <div
                    style={{
                      width: '100%',
                      height: '130px',
                      borderRadius: 'var(--a-radius)',
                      overflow: 'hidden',
                      marginBottom: '12px',
                      border: '1px solid rgba(0,0,0,0.08)',
                      background: 'var(--a-soft)',
                    }}
                  >
                    <img
                      src={t.previewImage}
                      alt={t.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      loading="lazy"
                    />
                  </div>
                )}

                <h3 style={{ fontSize: '1.08rem', margin: '6px 0', color: 'var(--text-main, var(--a-ink))' }}>
                  {t.name}
                </h3>
                <p
                  style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-muted, var(--a-muted))',
                    marginBottom: '14px',
                    lineHeight: 1.5,
                  }}
                >
                  {t.desc}
                </p>

                {/* Bảng màu */}
                {t.colors && t.colors.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', marginBottom: '18px' }}>
                    {t.colors.map((c, i) => (
                      <div
                        key={i}
                        style={{
                          width: '26px',
                          height: '26px',
                          borderRadius: '50%',
                          background: c,
                          border: '1px solid rgba(0,0,0,0.12)',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                        title={`Mã màu: ${c}`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Tông màu: chỉ mẫu có TEMPLATE_TONES; bấm là áp dụng mẫu với tông đó */}
              {TEMPLATE_TONES[t.id] && (
                <div className="theme-tones" role="group" aria-label={`Tông màu mẫu ${t.name}`}>
                  <span className="theme-tones-label">Tông màu</span>
                  {TEMPLATE_TONES[t.id].map((tone) => {
                    const on = isSelected && toneOf(t.id, config.tone) === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        className={`theme-tone${on ? ' is-on' : ''}`}
                        aria-pressed={on}
                        onClick={() => onSelectTheme(t.id, undefined, tone.id)}
                      >
                        <span className="theme-tone-dot" style={{ background: `linear-gradient(135deg, ${tone.swatch[0]} 50%, ${tone.swatch[1]} 50%)` }} aria-hidden="true" />
                        {tone.name}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="tool-btn"
                  style={{
                    flex: 1,
                    borderRadius: 'var(--a-radius-lg)',
                    fontSize: '0.82rem',
                    background: isSelected ? 'var(--ruby-primary, var(--a-accent))' : 'var(--a-card)',
                    color: isSelected ? 'var(--a-card)' : 'var(--text-main, var(--a-ink))',
                    border: '1px solid var(--border-gold, var(--a-line))',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                  onClick={() => handleApplyTheme(t)}
                >
                  {isSelected ? 'Đang Dùng Mẫu Này' : 'Áp Dụng Mẫu Này'}
                </button>

                <button
                  type="button"
                  className="tool-btn"
                  style={{
                    width: 'auto',
                    padding: '0 14px',
                    borderRadius: 'var(--a-radius-lg)',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                  onClick={() => handlePreviewTheme(t)}
                  title="Xem trước mẫu này trên toàn màn hình"
                >
                  <i className="fa-solid fa-eye" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
