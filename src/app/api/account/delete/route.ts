import { NextResponse } from 'next/server';
import { createClient, createServiceRoleClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const adminClient = createServiceRoleClient();
    const { error } = await adminClient.auth.admin.deleteUser(user.id);

    if (error) {
      return NextResponse.json(
        { error: 'Gagal menghapus akun pengguna' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan server saat menghapus akun' },
      { status: 500 }
    );
  }
}
