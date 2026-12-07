import { NextResponse } from 'next/server';
import { createClient, createServiceRoleClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
      return NextResponse.json(
        {
          error:
            'Koneksi Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.',
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const displayName = String(body.displayName ?? '').trim() || 'Sahabat Sumeleh';
    const mode = body.mode === 'makarya' ? 'makarya' : 'sinau';

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Format email tidak valid.' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Kata sandi minimal 6 karakter.' },
        { status: 400 }
      );
    }

    // Jika Service Role Key tersedia, buat akun + profil langsung tanpa terganjal konfirmasi email
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const adminClient = createServiceRoleClient();
      const { data: created, error: createErr } =
        await adminClient.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { display_name: displayName, mode },
        });

      if (createErr) {
        const msg = createErr.message.toLowerCase().includes('already')
          ? 'Email ini sudah terdaftar. Silakan langsung masuk.'
          : createErr.message;
        return NextResponse.json({ error: msg }, { status: 400 });
      }

      if (created.user) {
        await adminClient.from('profiles').upsert({
          id: created.user.id,
          role: 'user',
          mode,
          display_name: displayName,
          email,
          is_active: true,
        });
      }

      return NextResponse.json({ ok: true, autoSignIn: true });
    }

    // Fallback menggunakan anon signUp standar
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName, mode } },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (data.user && data.session) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        role: 'user',
        mode,
        display_name: displayName,
        email,
        is_active: true,
      });
    }

    return NextResponse.json({
      ok: true,
      autoSignIn: Boolean(data.session),
    });
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kendala saat memproses pendaftaran.' },
      { status: 500 }
    );
  }
}
