export interface UploadMediaResult {
  url: string;
  public_id: string;
  format: string;
  width?: number;
  height?: number;
  resource_type: string;
  duration?: number | null;
  bytes: number;
}

export interface UploadMediaClientOptions {
  weddingId?: string;
  folder?: 'album' | 'hero' | 'gallery' | 'video' | string;
  resourceType?: 'image' | 'video' | 'auto';
}

/**
 * Tải file (ảnh hoặc video) từ trình duyệt lên Cloudinary thông qua Server API /api/upload
 */
export async function uploadMediaToCloudinary(
  file: File,
  options: UploadMediaClientOptions = {}
): Promise<UploadMediaResult> {
  const {
    weddingId = 'default',
    folder = 'album',
    resourceType = 'auto',
  } = options;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('weddingId', weddingId);
  formData.append('folder', folder);
  formData.append('resourceType', resourceType);

  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  const json = await response.json();

  if (!response.ok || !json.success) {
    throw new Error(json.message || 'Không thể tải file lên Cloudinary');
  }

  return json.data as UploadMediaResult;
}

/**
 * Tối ưu hóa URL ảnh Cloudinary tự động (giảm dung lượng, đổi định dạng WebP/AVIF mượt mà)
 * Ví dụ: f_auto,q_auto,w_1000
 */
export function getOptimizedImageUrl(
  cloudinaryUrl: string,
  options: { width?: number; quality?: string | number; format?: string } = {}
): string {
  if (!cloudinaryUrl || !cloudinaryUrl.includes('res.cloudinary.com')) {
    return cloudinaryUrl;
  }

  const { width, quality = 'auto', format = 'auto' } = options;

  const transformations = [`f_${format}`, `q_${quality}`];
  if (width) {
    transformations.push(`w_${width}`, 'c_limit');
  }

  const transformString = transformations.join(',');

  // Chèn transformation vào sau /upload/
  return cloudinaryUrl.replace('/upload/', `/upload/${transformString}/`);
}

/**
 * Tối ưu hóa URL video Cloudinary tự động
 */
export function getOptimizedVideoUrl(
  cloudinaryUrl: string,
  options: { quality?: string | number } = {}
): string {
  if (!cloudinaryUrl || !cloudinaryUrl.includes('res.cloudinary.com')) {
    return cloudinaryUrl;
  }

  const { quality = 'auto' } = options;
  return cloudinaryUrl.replace('/upload/', `/upload/q_${quality},vc_auto/`);
}
