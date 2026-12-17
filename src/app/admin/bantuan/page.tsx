'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { HelpDirectoryItem } from '@/types/database';

export default function AdminBantuanPage() {
  const [institutionId, setInstitutionId] = useState<string | null>(null);
  const [items, setItems] = useState<HelpDirectoryItem[]>([]);
  const [name, setName] = useState('');
  const [type, setType] = useState('Konselor Kampus / BK');
  const [contact, setContact] = useState('');
  const [hours, setHours] = useState('Senin–Jumat, 08.00–16.00');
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
      .from('help_directory')
      .select('*')
      .eq('institution_id', me.institution_id)
      .order('created_at', { ascending: false });
    setItems((data as HelpDirectoryItem[]) ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!institutionId || !name.trim() || !contact.trim()) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from('help_directory').insert({
      institution_id: institutionId,
      name: name.trim(),
      type: type.trim(),
      contact: contact.trim(),
      hours: hours.trim(),
    });
    if (user) {
      await supabase.from('audit_logs').insert({
        admin_id: user.id,
        institution_id: institutionId,
        action: 'tambah_direktori_bantuan',
        target: name.trim(),
      });
    }
    setName('');
    setContact('');
    setStatusMsg('Layanan bantuan berhasil ditambahkan.');
    await load();
  }

  async function handleDelete(item: HelpDirectoryItem) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    await supabase.from('help_directory').delete().eq('id', item.id);
    if (user && institutionId) {
      await supabase.from('audit_logs').insert({
        admin_id: user.id,
        institution_id: institutionId,
        action: 'hapus_direktori_bantuan',
        target: item.name,
      });
    }
    setStatusMsg(`Layanan "${item.name}" dihapus.`);
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">
          Manajemen Direktori Bantuan
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Layanan konseling atau rujukan yang tampil di halaman &ldquo;Bicara dengan
          seseorang&rdquo; milik pengguna.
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
        className="grid gap-4 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6 sm:grid-cols-2"
      >
        <div>
          <label htmlFor="hName" className="mb-1 block text-xs font-semibold">
            Nama Layanan
          </label>
          <input
            id="hName"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Pusat Konseling Mahasiswa"
            className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="hType" className="mb-1 block text-xs font-semibold">
            Jenis Layanan
          </label>
          <input
            id="hType"
            required
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="hContact" className="mb-1 block text-xs font-semibold">
            Kontak (Telepon / WhatsApp / Email)
          </label>
          <input
            id="hContact"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="0812-0000-1111 / konseling@kampus.ac.id"
            className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="hHours" className="mb-1 block text-xs font-semibold">
            Jam Layanan
          </label>
          <input
            id="hHours"
            required
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="touch-target w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[var(--accent-indigo)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-indigo-hover)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Layanan</span>
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6">
        <h2 className="mb-4 font-heading text-xl font-semibold">
          Daftar Layanan Institusi
        </h2>
        {items.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            Belum ada layanan khusus institusi.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-soft)]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {item.type} · {item.contact} · {item.hours}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label={`Hapus ${item.name}`}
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
