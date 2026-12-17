'use client';

import { useEffect, useState } from 'react';
import { UserCheck, UserX, RotateCcw } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Group, Profile } from '@/types/database';

export default function AdminPenggunaPage() {
  const [institutionId, setInstitutionId] = useState<string | null>(null);
  const [users, setUsers] = useState<Profile[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function load() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: me } = await supabase
      .from('profiles')
      .select('institution_id')
      .eq('id', user.id)
      .single();

    if (!me?.institution_id) return;
    setInstitutionId(me.institution_id);

    // Hanya ambil kolom identitas & status, TIDAK PERNAH data kesehatan
    const [{ data: list }, { data: grp }] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, role, mode, display_name, email, institution_id, group_id, is_active, consent_at, created_at')
        .eq('institution_id', me.institution_id)
        .eq('role', 'user')
        .order('display_name'),
      supabase
        .from('groups')
        .select('*')
        .eq('institution_id', me.institution_id)
        .order('name'),
    ]);

    setUsers((list as Profile[]) ?? []);
    setGroups((grp as Group[]) ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function logAudit(action: string, target: string) {
    if (!institutionId) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('audit_logs').insert({
      admin_id: user.id,
      institution_id: institutionId,
      action,
      target,
    });
  }

  async function toggleActive(u: Profile) {
    const supabase = createClient();
    const nextActive = !u.is_active;
    await supabase
      .from('profiles')
      .update({ is_active: nextActive })
      .eq('id', u.id);
    await logAudit(
      nextActive ? 'aktifkan_pengguna' : 'nonaktifkan_pengguna',
      u.email || u.display_name
    );
    setStatusMsg(
      `Akun ${u.display_name} berhasil ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`
    );
    await load();
  }

  async function resetGroup(u: Profile) {
    const supabase = createClient();
    await supabase.from('profiles').update({ group_id: null }).eq('id', u.id);
    await logAudit('reset_kelompok_pengguna', u.email || u.display_name);
    setStatusMsg(`Kelompok untuk ${u.display_name} direset.`);
    await load();
  }

  const groupMap = new Map(groups.map((g) => [g.id, g.name]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Manajemen Pengguna
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Daftar akun institusi tanpa data kesehatan, skor, atau jawaban PSS-10.
        </p>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="rounded-xl border border-[#3F8F6B]/40 bg-[#3F8F6B]/10 p-3 text-sm text-[#2D6E51] dark:text-[#6EE0AA]"
        >
          {statusMsg}
        </div>
      )}

      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        {users.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            Belum ada pengguna terdaftar di institusi ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-soft)] text-xs text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4">Nama / Email</th>
                  <th className="py-2.5 pr-4">Kelompok</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4">
                      <div className="font-medium">{u.display_name}</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {u.email ?? '—'}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs">
                      {u.group_id ? groupMap.get(u.group_id) ?? '—' : 'Belum dipilih'}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.is_active
                            ? 'bg-[#3F8F6B]/15 text-[#2D6E51] dark:text-[#6EE0AA]'
                            : 'bg-[#C4503C]/15 text-[#9E3928] dark:text-[#F28B79]'
                        }`}
                      >
                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => toggleActive(u)}
                          className="touch-target inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                        >
                          {u.is_active ? (
                            <>
                              <UserX className="h-3.5 w-3.5 text-[#C4503C]" aria-hidden="true" />
                              <span>Nonaktifkan</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5 text-[#3F8F6B]" aria-hidden="true" />
                              <span>Aktifkan</span>
                            </>
                          )}
                        </button>
                        {u.group_id && (
                          <button
                            type="button"
                            onClick={() => resetGroup(u)}
                            className="touch-target inline-flex items-center gap-1 rounded-lg border border-[var(--border-soft)] px-2.5 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reset Kelompok</span>
                          </button>
                        )}
                      </div>
                    </td>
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
