import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function updateSessionAndGuard(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isUserRoute = pathname.startsWith('/app');
  const isAdminRoute = pathname.startsWith('/admin');
  const isOnboardingRoute = pathname.startsWith('/onboarding');
  const isAuthPage = pathname === '/masuk' || pathname === '/daftar';

  if (!user) {
    if (isUserRoute || isAdminRoute || isOnboardingRoute) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = '/masuk';
      redirectUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(redirectUrl);
    }
    return supabaseResponse;
  }

  // Ambil role & status profil dari database
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active, consent_at')
    .eq('id', user.id)
    .maybeSingle();

  const role = profile?.role ?? 'user';
  const isActive = profile?.is_active ?? true;
  const hasConsent = Boolean(profile?.consent_at);

  // Jika akun dinonaktifkan oleh admin
  if (!isActive && (isUserRoute || isAdminRoute)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/masuk';
    redirectUrl.searchParams.set('error', 'nonaktif');
    return NextResponse.redirect(redirectUrl);
  }

  // Arahkan otomatis dari halaman login/daftar sesuai role
  if (isAuthPage) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = role === 'admin' ? '/admin' : hasConsent ? '/app' : '/onboarding';
    return NextResponse.redirect(redirectUrl);
  }

  // Proteksi role ADMIN vs USER
  if (isAdminRoute && role !== 'admin') {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/app';
    return NextResponse.redirect(redirectUrl);
  }

  if ((isUserRoute || isOnboardingRoute) && role === 'admin') {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/admin';
    return NextResponse.redirect(redirectUrl);
  }

  // User yang belum onboarding/consent diarahkan ke /onboarding
  if (isUserRoute && role === 'user' && !hasConsent) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/onboarding';
    return NextResponse.redirect(redirectUrl);
  }

  return supabaseResponse;
}
