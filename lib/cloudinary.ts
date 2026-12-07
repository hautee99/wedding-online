import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

// Cấu hình Cloudinary Server-Side
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const isCloudinaryConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

export interface UploadMediaOptions {
  weddingId?: string;
  folder?: string;
  resourceType?: 'image' | 'video' | 'auto';
  tags?: string[];
}

/**
 * Tải file (ảnh hoặc video) từ Buffer lên Cloudinary
 * Tự động phân cấp thư mục theo từng cặp đôi: weddings/{weddingId}/{folder}
 */
export async function uploadBufferToCloudinary(
  buffer: Buffer,
  filename: string,
  options: UploadMediaOptions = {}
): Promise<UploadApiResponse> {
  if (!isCloudinaryConfigured) {
    throw new Error('Cloudinary chưa được cấu hình. Vui lòng kiểm tra file .env.local.');
  }

  const {
    weddingId = 'default',
    folder = 'album',
    resourceType = 'auto',
    tags = ['wedding', weddingId],
  } = options;

  const targetFolder = `weddings/${weddingId}/${folder}`;

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: targetFolder,
        resource_type: resourceType,
        tags,
        use_filename: true,
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => {
        if (error || !result) {
          console.error('❌ Lỗi upload Cloudinary:', error);
          reject(error || new Error('Upload thất bại'));
        } else {
          resolve(result);
        }
      }
    );

    uploadStream.end(buffer);
  });
}

export default cloudinary;
