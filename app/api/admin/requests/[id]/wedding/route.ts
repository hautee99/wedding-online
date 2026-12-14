import { withAdmin } from '@/lib/myApi';
import { weddingFromRequest } from '@/lib/quickOrderService';

export const runtime = 'nodejs';

/** Tạo thiệp nháp từ yêu cầu và gắn vào tài khoản cặp đôi. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return withAdmin(request, () => weddingFromRequest(id));
}
