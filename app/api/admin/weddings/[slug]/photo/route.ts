import { normalizeSlug } from '@/lib/adminWeddingService';
import { withAdmin } from '@/lib/myApi';
import { uploadWeddingPhoto } from '@/lib/weddingPhotoUpload';

export const runtime = 'nodejs';

export const POST = (request: Request, { params }: { params: Promise<{ slug: string }> }) =>
  withAdmin(request, async (user) => uploadWeddingPhoto(request, normalizeSlug((await params).slug), user.id, 600));
