import { normalizeSlug } from '@/lib/adminWeddingService';
import { withAdmin } from '@/lib/myApi';
import { uploadWeddingMusic } from '@/lib/weddingPhotoUpload';

export const runtime = 'nodejs';

/** Chỉ admin tải nhạc nền riêng cho thiệp. */
export const POST = (request: Request, { params }: { params: Promise<{ slug: string }> }) =>
  withAdmin(request, async (user) => uploadWeddingMusic(request, normalizeSlug((await params).slug), user.id));
