import { createClient } from '@/lib/supabase/server';
import type { AuditLog } from '@/types/database';

export default async function AdminLogPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: me } = await supabase
    .from('profiles')
    .select('institution_id')
    .eq('id', user!.id)
    .single();

  let logs: AuditLog[] = [];
  if (me?.institution_id) {
    const { data } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('institution_id', me.institution_id)
      .order('created_at', { ascending: false })
      .limit(50);
    logs = (data as AuditLog[]) ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Log Aktivitas Admin
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Jejak audit tindakan administratif untuk akuntabilitas dan transparansi.
        </p>
      </div>

      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        {logs.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            Belum ada aktivitas admin tercatat.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-soft)] text-xs text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4">Waktu</th>
                  <th className="py-2.5 pr-4">Aksi</th>
                  <th className="py-2.5">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 pr-4 text-xs text-[var(--text-muted)]">
                      {new Date(log.created_at).toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-[var(--accent-indigo)]">
                      {log.action}
                    </td>
                    <td className="py-3">{log.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
