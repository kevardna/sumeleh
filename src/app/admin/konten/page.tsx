'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { ContentItem } from '@/types/database';

export default function AdminKontenPage() {
  const [institutionId, setInstitutionId] = useState<string | null>(null);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [kind, setKind] = useState<'tip' | 'jeda' | 'rencana'>('tip');
  const [mode, setMode] = useState<'semua' | 'sinau' | 'makarya'>('semua');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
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

    const { data } = await supabase
      .from('content_items')
      .select('*')
      .eq('institution_id', me.institution_id)
      .order('created_at', { ascending: false });
    setItems((data as ContentItem[]) ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!institutionId || !title.trim() || !body.trim()) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from('content_items').insert({
      institution_id: institutionId,
      kind,
      mode,
      title: title.trim(),
      body: body.trim(),
    });
    if (user) {
      await supabase.from('audit_logs').insert({
        admin_id: user.id,
        institution_id: institutionId,
        action: 'tambah_konten',
        target: `${kind}: ${title.trim()}`,
      });
    }
    setTitle('');
    setBody('');
    setStatusMsg('Konten berhasil ditambahkan.');
    await load();
  }

  async function handleDelete(item: ContentItem) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    await supabase.from('content_items').delete().eq('id', item.id);
    if (user && institutionId) {
      await supabase.from('audit_logs').insert({
        admin_id: user.id,
        institution_id: institutionId,
        action: 'hapus_konten',
        target: item.title,
      });
    }
    setStatusMsg(`Konten "${item.title}" dihapus.`);
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Manajemen Konten &amp; Templat
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Kelola tips, latihan jeda, dan templat Rencana Pulih untuk pengguna
          institusi Anda.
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

      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cKind" className="mb-1 block text-xs font-semibold">
              Jenis Konten
            </label>
            <select
              id="cKind"
              value={kind}
              onChange={(e) => setKind(e.target.value as 'tip' | 'jeda' | 'rencana')}
              className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            >
              <option value="tip">Tips Wellbeing</option>
              <option value="jeda">Latihan Jeda</option>
              <option value="rencana">Templat Rencana Pulih</option>
            </select>
          </div>
          <div>
            <label htmlFor="cMode" className="mb-1 block text-xs font-semibold">
              Target Mode
            </label>
            <select
              id="cMode"
              value={mode}
              onChange={(e) => setMode(e.target.value as 'semua' | 'sinau' | 'makarya')}
              className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            >
              <option value="semua">Semua Mode</option>
              <option value="sinau">Mode Sinau</option>
              <option value="makarya">Mode Makarya</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="cTitle" className="mb-1 block text-xs font-semibold">
            Judul
          </label>
          <input
            id="cTitle"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Jeda Mikro Antara Kuliah"
            className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="cBody" className="mb-1 block text-xs font-semibold">
            Isi Konten
          </label>
          <textarea
            id="cBody"
            required
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Tulis pesan singkat yang hangat dan praktis..."
            className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="touch-target inline-flex items-center gap-2 rounded-xl bg-[var(--accent-indigo)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-indigo-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Simpan Konten</span>
        </button>
      </form>

      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-4 font-heading text-xl font-semibold">Daftar Konten</h2>
        {items.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">Belum ada konten.</p>
        ) : (
          <ul className="divide-y divide-[var(--border-soft)]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-indigo)]">
                    {item.kind} · {item.mode}
                  </span>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-[var(--text-muted)]">{item.body}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label={`Hapus ${item.title}`}
                  className="touch-target rounded-xl p-2 text-[#C4503C] hover:bg-[#C4503C]/10"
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
