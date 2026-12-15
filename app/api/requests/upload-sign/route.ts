import { readJson, withUser } from '@/lib/myApi';
import { signUpload } from '@/lib/quickOrderService';

export const runtime = 'nodejs';

/** Chữ ký để trình duyệt tải ảnh thẳng lên Cloudinary, vào thư mục nháp riêng của người dùng. */
export const POST = (request: Request) =>
  withUser(request, async (user) => signUpload(user, ((await readJson(request)) as { draftId?: unknown })?.draftId));
