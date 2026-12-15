import { readJson, withUser } from '@/lib/myApi';
import { createRequest, listMyRequests } from '@/lib/quickOrderService';

export const runtime = 'nodejs';

/** Yêu cầu "Tạo thiệp nhanh" của người đang đăng nhập. */
export const GET = (request: Request) => withUser(request, (user) => listMyRequests(user.id));
export const POST = (request: Request) => withUser(request, async (user) => createRequest(user, await readJson(request)));
