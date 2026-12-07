import { NextResponse } from 'next/server';
import { DEFAULT_WISHES } from '@/lib/defaultData';
import { RsvpEntry } from '@/lib/types';

// In-memory store for server runtime (can be connected to a DB like Supabase, Prisma, or MongoDB if desired)
let serverWishes: RsvpEntry[] = [...DEFAULT_WISHES];

export async function GET() {
  return NextResponse.json({
    success: true,
    data: serverWishes,
    total: serverWishes.length,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, side, attending, guestsCount, message } = body;

    if (!name || typeof name !== 'string') {
      return NextResponse.json(
        { success: false, message: 'Vui lòng cung cấp họ và tên khách mời.' },
        { status: 400 }
      );
    }

    const newWish: RsvpEntry = {
      id: Date.now(),
      name: name.trim(),
      side: side === 'Nhà Gái' ? 'Nhà Gái' : 'Nhà Trai',
      attending: attending === 'no' ? 'no' : 'yes',
      guestsCount: attending === 'no' ? 0 : Number(guestsCount) || 1,
      message: message ? message.trim() : 'Chúc hai bạn trăm năm hạnh phúc!',
      createdAt: new Date().toISOString(),
    };

    serverWishes = [newWish, ...serverWishes];

    return NextResponse.json({
      success: true,
      message: 'Đã lưu phản hồi RSVP thành công!',
      data: newWish,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Lỗi xử lý yêu cầu RSVP.' },
      { status: 500 }
    );
  }
}
