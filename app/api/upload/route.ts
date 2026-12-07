import { NextResponse } from 'next/server';
import { uploadBufferToCloudinary, isCloudinaryConfigured } from '@/lib/cloudinary';
import { getAdminSessionUser } from '@/lib/oauth';
import { getErrorMessage } from '@/lib/errors';

export const runtime = 'nodejs';

// Giới hạn kích thước file: 25MB cho ảnh, 100MB cho video
const MAX_IMAGE_SIZE = 25 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;
// Nhạc nền: một bài mp3 thường 3–10MB
const MAX_AUDIO_SIZE = 20 * 1024 * 1024;

export async function GET() {
  return NextResponse.json({
    success: true,
    configured: isCloudinaryConfigured,
    message: isCloudinaryConfigured
      ? 'Cloudinary đã được cấu hình sẵn sàng.'
      : 'Cloudinary chưa được cấu hình. Vui lòng thêm CLOUDINARY_* vào .env.local.',
  });
}

export async function POST(request: Request) {
  if (!(await getAdminSessionUser())) {
    return NextResponse.json(
      { success: false, message: 'Bạn cần đăng nhập tài khoản quản trị để tải file lên.' },
      { status: 403 }
    );
  }

  try {
    if (!isCloudinaryConfigured) {
      return NextResponse.json(
        {
          success: false,
          message: 'Cloudinary chưa được cấu hình trong hệ thống (.env.local).',
        },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const weddingId = (formData.get('weddingId') as string) || 'default';
    const folder = (formData.get('folder') as string) || 'album';
    const customResourceType = (formData.get('resourceType') as 'image' | 'video' | 'auto') || 'auto';

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'Vui lòng chọn file cần tải lên.' },
        { status: 400 }
      );
    }

    // Xác định loại file
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    const isAudio = file.type.startsWith('audio/');

    if (!isImage && !isVideo && !isAudio) {
      return NextResponse.json(
        { success: false, message: 'Chỉ chấp nhận file hình ảnh, video hoặc nhạc.' },
        { status: 400 }
      );
    }

    // Kiểm tra dung lượng
    const maxSize = isAudio ? MAX_AUDIO_SIZE : isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          message: `Dung lượng file vượt quá giới hạn cho phép (${isAudio ? '20MB cho nhạc' : isVideo ? '100MB cho video' : '25MB cho ảnh'}).`,
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Cloudinary lưu file âm thanh dưới loại "video"
    const resourceType = customResourceType !== 'auto'
      ? customResourceType
      : isVideo || isAudio
      ? 'video'
      : 'image';

    const result = await uploadBufferToCloudinary(buffer, file.name, {
      weddingId,
      folder,
      resourceType,
    });

    return NextResponse.json({
      success: true,
      message: 'Tải file lên Cloudinary thành công!',
      data: {
        url: result.secure_url,
        public_id: result.public_id,
        format: result.format,
        width: result.width,
        height: result.height,
        resource_type: result.resource_type,
        duration: result.duration || null,
        bytes: result.bytes,
      },
    });
  } catch (error) {
    console.error('❌ Lỗi upload API:', error);
    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error, 'Có lỗi xảy ra trong quá trình tải file lên.'),
      },
      { status: 500 }
    );
  }
}
