import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AppShell } from '@/components/app-shell';
import type { UserMode } from '@/types/database';

export default async function UserAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/masuk');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, mode, role, is_active, consent_at')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.role === 'admin') {
    redirect('/admin');
  }
  if (profile && !profile.is_active) {
    redirect('/masuk?error=nonaktif');
  }
  if (!profile?.consent_at) {
    redirect('/onboarding');
  }

  return (
    <AppShell
      displayName={profile.display_name}
      mode={(profile.mode as UserMode) ?? 'sinau'}
    >
      {children}
    </AppShell>
  );
}
