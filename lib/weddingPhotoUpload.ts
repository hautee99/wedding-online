import { AdminServiceError } from './adminWeddingService';
import { isCloudinaryConfigured, uploadBufferToCloudinary } from './cloudinary';

const MAX_SIZE = 10 * 1024 * 1024;
const PER_HOUR = 60;
// Chỉ chặn trong một tiến trình; chạy nhiều máy chủ thì cần bộ đếm dùng chung
const recent = new Map<string, number[]>();

/** Nhìn nội dung tệp thay vì tin phần mở rộng hay content-type do máy khách khai. */
function isPhoto(b: Buffer) {
  return (
    b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ||
    b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ||
    (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP')
  );
}

/** Tải một ảnh trong form lên thư mục `weddings/<slug>/` trên Cloudinary, trả về link. */
export async function uploadWeddingPhoto(request: Request, slug: string, who: string, perHour = PER_HOUR): Promise<{ url: string }> {
  if (!isCloudinaryConfigured) throw new AdminServiceError('', 503);
  if (Number(request.headers.get('content-length') || 0) > MAX_SIZE + 10_000) throw new AdminServiceError('Ảnh lớn hơn 10MB, bạn chọn ảnh nhẹ hơn nhé.', 413);
  const now = Date.now();
  const times = (recent.get(who) || []).filter((t) => now - t < 3_600_000);
  if (times.length >= perHour) throw new AdminServiceError('Bạn tải khá nhiều ảnh rồi, nghỉ một lát rồi tải tiếp nhé.', 429);
  const file = (await request.formData()).get('file');
  if (!(file instanceof File)) throw new AdminServiceError('Chưa có ảnh nào được chọn.');
  if (file.size > MAX_SIZE) throw new AdminServiceError('Ảnh lớn hơn 10MB, bạn chọn ảnh nhẹ hơn nhé.', 413);
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isPhoto(buffer)) throw new AdminServiceError('Chỉ nhận ảnh JPG, PNG hoặc WebP.', 415);
  recent.set(who, [...times, now]);
  const result = await uploadBufferToCloudinary(buffer, 'anh', { weddingId: slug, folder: 'album', resourceType: 'image' });
  return { url: result.secure_url };
}

const MAX_MUSIC = 20 * 1024 * 1024;

/** MP3 (thẻ ID3 hoặc khung MPEG), M4A/AAC (hộp ftyp) — xem nội dung, không tin đuôi tệp. */
function isMusic(b: Buffer) {
  return (
    b.toString('latin1', 0, 3) === 'ID3' ||
    (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) ||
    b.toString('latin1', 4, 8) === 'ftyp'
  );
}

/** Tải bài nhạc nền của thiệp lên `weddings/<slug>/nhac` trên Cloudinary, trả về link. */
export async function uploadWeddingMusic(request: Request, slug: string, who: string, perHour = 30): Promise<{ url: string }> {
  if (!isCloudinaryConfigured) throw new AdminServiceError('', 503);
  const tooBig = 'Bài nhạc lớn hơn 20MB, bạn chọn bản nhẹ hơn nhé.';
  if (Number(request.headers.get('content-length') || 0) > MAX_MUSIC + 10_000) throw new AdminServiceError(tooBig, 413);
  const now = Date.now();
  const key = `music:${who}`;
  const times = (recent.get(key) || []).filter((t) => now - t < 3_600_000);
  if (times.length >= perHour) throw new AdminServiceError('Bạn tải khá nhiều nhạc rồi, nghỉ một lát rồi tải tiếp nhé.', 429);
  const file = (await request.formData()).get('file');
  if (!(file instanceof File)) throw new AdminServiceError('Chưa có bài nhạc nào được chọn.');
  if (file.size > MAX_MUSIC) throw new AdminServiceError(tooBig, 413);
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isMusic(buffer)) throw new AdminServiceError('Chỉ nhận nhạc MP3 hoặc M4A.', 415);
  recent.set(key, [...times, now]);
  // Cloudinary xếp âm thanh vào loại "video"
  const result = await uploadBufferToCloudinary(buffer, 'nhac', { weddingId: slug, folder: 'nhac', resourceType: 'video' });
  return { url: result.secure_url };
}
