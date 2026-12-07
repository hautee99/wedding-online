import { NextResponse } from 'next/server';
import { getSessionUser, clearSessionCookie } from '@/lib/oauth';

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({
    user,
    isAuthenticated: !!user,
  });
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({
    success: true,
    message: 'Đã đăng xuất thành công',
  });
}
