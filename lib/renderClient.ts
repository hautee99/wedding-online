import type { WeddingConfig } from './types';

/**
 * Xin máy chủ dựng thiệp. Code các mẫu thiệp chỉ nằm trên máy chủ (lib/templates là server-only),
 * trình duyệt chỉ nhận về HTML của đúng tấm thiệp đang xem.
 */
export async function fetchInvitationHtml(config: WeddingConfig, guest: string, signal?: AbortSignal): Promise<string> {
  // HTML cũ lưu kèm thiệp không dùng để dựng, bỏ đi cho nhẹ
  const { customAiHtml: _ai, ...clean } = config as WeddingConfig & { customHtml?: string };
  delete (clean as { customHtml?: string }).customHtml;
  const res = await fetch('/api/render', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config: clean, guest }),
    signal,
  });
  if (!res.ok) throw new Error(`Không dựng được thiệp (${res.status})`);
  const data = (await res.json()) as { html?: unknown };
  if (typeof data.html !== 'string') throw new Error('Không dựng được thiệp');
  return data.html;
}

/** Thiệp xem thử ở trang chủ (cặp đôi hư cấu), dựng trên máy chủ và lưu đệm theo tham số. */
export async function fetchPreviewHtml(
  p: { groom: string; bride: string; date: string; template: string; tone?: string },
  signal?: AbortSignal,
): Promise<string> {
  const q = new URLSearchParams({ groom: p.groom, bride: p.bride, date: p.date, template: p.template, ...(p.tone ? { tone: p.tone } : {}) });
  const res = await fetch(`/api/preview?${q}`, { signal });
  if (!res.ok) throw new Error(`Không dựng được thiệp (${res.status})`);
  const data = (await res.json()) as { html?: unknown };
  if (typeof data.html !== 'string') throw new Error('Không dựng được thiệp');
  return data.html;
}
