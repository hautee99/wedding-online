import { withAdmin } from '@/lib/myApi';
import { listAllRequests } from '@/lib/quickOrderService';

export const runtime = 'nodejs';

export const GET = (request: Request) => withAdmin(request, () => listAllRequests());
