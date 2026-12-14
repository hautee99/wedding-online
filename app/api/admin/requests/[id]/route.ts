import { readJson, withAdmin } from '@/lib/myApi';
import { setRequestStatus } from '@/lib/quickOrderService';

export const runtime = 'nodejs';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withAdmin(request, async () => setRequestStatus(id, ((await readJson(request)) as { status?: unknown })?.status));
}
