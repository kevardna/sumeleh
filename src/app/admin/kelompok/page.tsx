'use client';

import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Group, Institution } from '@/types/database';

export default function AdminKelompokPage() {
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [newName, setNewName] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function load() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('institution_id')
      .eq('id', user.id)
      .single();

    if (!profile?.institution_id) return;

    const [{ data: inst }, { data: grp }] = await Promise.all([
      supabase.from('institutions').select('*').eq('id', profile.institution_id).single(),
      supabase
        .from('groups')
        .select('*')
        .eq('institution_id', profile.institution_id)
        .order('name'),
    ]);

    setInstitution(inst as Institution | null);
    setGroups((grp as Group[]) ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function logAudit(action: string, target: string) {
    if (!institution) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('audit_logs').insert({
      admin_id: user.id,
      institution_id: institution.id,
      action,
      target,
    });
  }

  async function handleAddGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!institution || !newName.trim()) return;
    const supabase = createClient();
    const { error } = await supabase.from('groups').insert({
      institution_id: institution.id,
      name: newName.trim(),
    });
    if (!error) {
      await logAudit('buat_kelompok', newName.trim());
      setNewName('');
      setStatusMsg('Kelompok baru berhasil ditambahkan.');
      await load();
    }
  }

  async function handleDeleteGroup(g: Group) {
    if (!window.confirm(`Hapus kelompok "${g.name}"?`)) return;
    const supabase = createClient();
    await supabase.from('groups').delete().eq('id', g.id);
    await logAudit('hapus_kelompok', g.name);
    setStatusMsg(`Kelompok "${g.name}" dihapus.`);
    await load();
  }

  async function handleRotateInviteCode() {
    if (!institution) return;
    const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    const prefix = institution.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();
    const nextCode = `${prefix}-${randomPart}`;

    const supabase = createClient();
    await supabase
      .from('institutions')
      .update({ invite_code: nextCode })
      .eq('id', institution.id);
    await logAudit('buat_kode_undangan', nextCode);
    setStatusMsg(`Kode undangan diperbarui menjadi ${nextCode}.`);
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Kelompok &amp; Kode Undangan
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Kelola fakultas, kelas, atau divisi serta kode undangan institusi.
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

      {/* Kode Undangan */}
      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        <h2 className="font-heading text-xl font-semibold">Kode Undangan Institusi</h2>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-5 py-3 font-mono text-xl font-bold tracking-widest text-[var(--accent-indigo)]">
            {institution?.invite_code ?? '—'}
          </div>
          <button
            type="button"
            onClick={handleRotateInviteCode}
            className="touch-target inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium hover:bg-[var(--bg-subtle)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Buat Kode Baru</span>
          </button>
        </div>
      </section>

      {/* Tambah Kelompok */}
      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="font-heading text-xl font-semibold">Daftar Kelompok</h2>
        <form onSubmit={handleAddGroup} className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama kelompok baru (mis. Fakultas Teknik)"
            className="touch-target flex-1 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-indigo)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-indigo-hover)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah</span>
          </button>
        </form>

        {groups.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">Belum ada kelompok.</p>
        ) : (
          <ul className="divide-y divide-[var(--border-soft)]">
            {groups.map((g) => (
              <li key={g.id} className="flex items-center justify-between py-3">
                <span className="text-sm font-medium">{g.name}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteGroup(g)}
                  aria-label={`Hapus ${g.name}`}
                  className="touch-target inline-flex items-center justify-center rounded-xl p-2 text-[#C4503C] hover:bg-[#C4503C]/10"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
