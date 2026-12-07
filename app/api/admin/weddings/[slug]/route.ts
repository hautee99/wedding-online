import { adminReadWedding, adminSaveWedding } from '@/lib/adminEditService';
import { readJson, withAdmin } from '@/lib/myApi';

export const runtime = 'nodejs';

interface Ctx { params: Promise<{ slug: string }> }

export const GET = (request: Request, { params }: Ctx) => withAdmin(request, async () => adminReadWedding((await params).slug));
export const PUT = (request: Request, { params }: Ctx) => withAdmin(request, async () => adminSaveWedding((await params).slug, await readJson(request)));
