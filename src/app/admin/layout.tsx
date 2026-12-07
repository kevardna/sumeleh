import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdminShell } from '@/components/admin-shell';

export default async function AdminLayout({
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
    .select('display_name, role, institution_id, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || profile.role !== 'admin') {
    redirect('/app');
  }
  if (!profile.is_active) {
    redirect('/masuk?error=nonaktif');
  }

  let institutionName = 'Institusi';
  if (profile.institution_id) {
    const { data: inst } = await supabase
      .from('institutions')
      .select('name')
      .eq('id', profile.institution_id)
      .maybeSingle();
    if (inst?.name) institutionName = inst.name;
  }

  return (
    <AdminShell
      displayName={profile.display_name}
      institutionName={institutionName}
    >
      {children}
    </AdminShell>
  );
}
