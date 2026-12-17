import type { SumelehLevel, UserMode } from '@/config/score-config';

export interface RecoveryStepTemplate {
  day: number;
  title: string;
  description: string;
}

export function getDefaultRecoverySteps(
  level: SumelehLevel,
  mode: UserMode
): RecoveryStepTemplate[] {
  if (level === 'hijau') {
    return mode === 'sinau'
      ? [
          {
            day: 1,
            title: 'Jaga ritme belajar 50/10',
            description:
              'Belajar fokus 50 menit lalu istirahat 10 menit tanpa melihat ponsel.',
          },
          {
            day: 2,
            title: 'Tidur cukup 7–8 jam',
            description:
              'Matikan layar 30 menit sebelum tidur agar otak mengolah materi lebih baik.',
          },
          {
            day: 3,
            title: 'Apresiasi diri',
            description:
              'Catat satu hal kecil yang berhasil kamu selesaikan minggu ini dengan tenang.',
          },
        ]
      : [
          {
            day: 1,
            title: 'Pasang batas jam selesai kerja',
            description:
              'Tutup laptop tepat waktu dan lakukan transisi 10 menit sebelum aktivitas rumah.',
          },
          {
            day: 2,
            title: 'Jeda mata 20-20-20',
            description:
              'Setiap 20 menit menatap layar, lihat objek sejauh 6 meter selama 20 detik.',
          },
          {
            day: 3,
            title: 'Jalan santai 15 menit',
            description:
              'Ambil udara segar di pagi atau sore hari tanpa membawa urusan rapat.',
          },
        ];
  }

  if (level === 'kuning') {
    return mode === 'sinau'
      ? [
          {
            day: 1,
            title: 'Pilah 2 tugas paling mendesak',
            description:
              'Tulis semua deadline, lalu pilih 2 saja untuk dikerjakan hari ini. Sisanya tunggu besok.',
          },
          {
            day: 2,
            title: 'Kurangi layar hiburan malam',
            description:
              'Batasi scroll media sosial maksimal 30 menit setelah pukul 21.00 agar tidur lebih nyenyak.',
          },
          {
            day: 3,
            title: 'Latihan napas 4-7-8',
            description:
              'Buka menu Jeda Cerdas dan lakukan 4 siklus napas tenang sebelum mulai belajar.',
          },
        ]
      : [
          {
            day: 1,
            title: 'Audit rapat yang bisa jadi pesan singkat',
            description:
              'Tinjau kalender besok; ajukan pembaruan asinkron untuk 1 rapat yang tidak mendesak.',
          },
          {
            day: 2,
            title: 'Jeda makan siang tanpa layar',
            description:
              'Sisihkan minimal 30 menit makan siang tanpa membalas chat kerja atau email.',
          },
          {
            day: 3,
            title: 'Tidur lebih awal 45 menit',
            description:
              'Prioritaskan pemulihan fisik malam ini daripada menyelesaikan tugas tambahan.',
          },
        ];
  }

  // level === 'merah'
  return mode === 'sinau'
    ? [
        {
          day: 1,
          title: 'Berhenti sejenak & turunkan standar perfeksionis',
          description:
            'Tugas yang selesai lebih baik daripada sempurna tapi menguras habis energimu. Mulai dari bagian termudah selama 15 menit.',
        },
        {
          day: 2,
          title: 'Komunikasikan beban dengan dosen atau teman',
          description:
            'Jika ada tenggat yang bertumpuk, coba minta perpanjangan atau bagi tugas kelompok lebih adil.',
        },
        {
          day: 3,
          title: 'Hubungi orang tepercaya atau konselor',
          description:
            'Gunakan tombol "Bicara dengan seseorang" jika rasa lelah terasa menetap. Kamu tidak sendirian.',
        },
      ]
    : [
        {
          day: 1,
          title: 'Negosiasi ulang prioritas dengan atasan/tim',
          description:
            'Sampaikan kapasitas mingguanmu secara jujur dan sepakati tugas mana yang bisa digeser.',
        },
        {
          day: 2,
          title: 'Hentikan lembur malam ini',
          description:
            'Ambil jeda penuh setelah jam kerja, lakukan Jeda Cerdas, dan usahakan tidur minimal 7 jam.',
        },
        {
          day: 3,
          title: 'Gunakan layanan dukungan / EAP',
          description:
            'Buka halaman Bantuan untuk berbicara dengan konselor EAP atau layanan Kemenkes 119 ext. 8.',
        },
      ];
}

export const PSS10_QUESTIONS: ReadonlyArray<{
  index: number;
  text: string;
  reversed: boolean;
}> = [
  {
    index: 0,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda merasa kesal karena sesuatu yang terjadi secara tak terduga?',
    reversed: false,
  },
  {
    index: 1,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda merasa tidak mampu mengendalikan hal-hal penting dalam hidup Anda?',
    reversed: false,
  },
  {
    index: 2,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda merasa gugup dan tertekan?',
    reversed: false,
  },
  {
    index: 3,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda merasa yakin dengan kemampuan Anda menangani masalah pribadi?',
    reversed: true,
  },
  {
    index: 4,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda merasa segala sesuatunya berjalan sesuai keinginan Anda?',
    reversed: true,
  },
  {
    index: 5,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda merasa tidak sanggup mengatasi semua hal yang harus Anda lakukan?',
    reversed: false,
  },
  {
    index: 6,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda mampu mengendalikan rasa jengkel dalam hidup Anda?',
    reversed: true,
  },
  {
    index: 7,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda merasa mampu menguasai keadaan?',
    reversed: true,
  },
  {
    index: 8,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda merasa marah karena hal-hal yang berada di luar kendali Anda?',
    reversed: false,
  },
  {
    index: 9,
    text: 'Dalam 2 minggu terakhir, seberapa sering Anda merasa kesulitan menumpuk begitu tinggi hingga tidak dapat mengatasinya?',
    reversed: false,
  },
];

export const PSS10_OPTIONS = [
  { value: 0, label: 'Tidak pernah' },
  { value: 1, label: 'Hampir tidak pernah' },
  { value: 2, label: 'Kadang-kadang' },
  { value: 3, label: 'Cukup sering' },
  { value: 4, label: 'Sangat sering' },
] as const;

export const NATIONAL_HELP_SERVICES = [
  {
    id: 'kemenkes-119',
    name: 'Healthline Kemenkes RI (Layanan Sejiwa)',
    type: 'Layanan Nasional 24 Jam',
    contact: 'Telepon 119 ext. 8',
    hours: '24 Jam / Setiap Hari',
  },
  {
    id: 'halo-kemenkes',
    name: 'Halo Kemenkes',
    type: 'Informasi Kesehatan Nasional',
    contact: '1500-567 / SMS 0812-8156-2620',
    hours: 'Senin–Minggu, 07.00–22.00 WIB',
  },
];
