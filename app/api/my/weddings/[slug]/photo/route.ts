import { withOwner } from '@/lib/myApi';
import { assertOwner } from '@/lib/myWeddingService';
import { uploadWeddingPhoto } from '@/lib/weddingPhotoUpload';

export const runtime = 'nodejs';

export const POST = (request: Request, { params }: { params: Promise<{ slug: string }> }) =>
  withOwner(request, async (user) => uploadWeddingPhoto(request, await assertOwner(user.id, (await params).slug), user.id));
