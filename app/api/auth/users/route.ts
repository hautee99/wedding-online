import { NextResponse } from 'next/server';
import { getAllUsers } from '@/lib/usersStorage';
import { toClientUser } from '@/lib/authServer';
import { getAdminSessionUser } from '@/lib/oauth';

export async function GET() {
  if (!(await getAdminSessionUser())) {
    return NextResponse.json(
      { success: false, message: 'Chỉ quản trị viên mới xem được danh sách tài khoản.' },
      { status: 403 }
    );
  }

  const users = await getAllUsers();
  const sanitized = users.map(toClientUser);
  return NextResponse.json({
    success: true,
    total: sanitized.length,
    users: sanitized,
  });
}
