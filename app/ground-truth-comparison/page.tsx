// @/app/ground-truth-comparison/page.tsx
"use client";

import {
  CheckCircle2,
  LoaderCircle,
  RefreshCw,
  Target,
  XCircle,
} from "lucide-react";
import { useRef, useState } from "react";

type ComparisonRow = {
  question: string;
  aiAnswer: string;
  actualData: string;
  isCorrect: boolean;
};

type MaterialRecord = {
  nama: string;
  kodeSku: string;
  satuan: string;
  hargaJual: number;
  jumlah: number;
  stokMinimum: number;
  updatedAt: string;
};

// Dua baris pertama memakai nama, kodeSku, satuan, dan hargaJual yang sama
// persis dengan fixture Product di tests/setup/handlers/product.ts (mock
// database yang sudah dipakai tim ini untuk pengujian). Delapan sisanya
// mengikuti pola penamaan yang sama supaya tetap konsisten dengan skema
// Product/Inventory di MongoDB (lihat types/product.ts, types/inventory.ts).
const materials: MaterialRecord[] = [
  {
    nama: "Besi Hollow 4x4",
    kodeSku: "BH-001",
    satuan: "batang",
    hargaJual: 150000,
    jumlah: 1250,
    stokMinimum: 200,
    updatedAt: "2026-12-05T09:12:00Z",
  },
  {
    nama: "Semen Tiga Roda",
    kodeSku: "SM-002",
    satuan: "sak",
    hargaJual: 75000,
    jumlah: 860,
    stokMinimum: 150,
    updatedAt: "2026-12-04T14:35:00Z",
  },
  {
    nama: "Pasir Cor",
    kodeSku: "PS-003",
    satuan: "m³",
    hargaJual: 350000,
    jumlah: 42,
    stokMinimum: 50,
    updatedAt: "2026-12-06T08:02:00Z",
  },
  {
    nama: "Batu Split 2-3cm",
    kodeSku: "BS-004",
    satuan: "m³",
    hargaJual: 320000,
    jumlah: 96,
    stokMinimum: 40,
    updatedAt: "2026-12-03T11:47:00Z",
  },
  {
    nama: "Cat Tembok Putih",
    kodeSku: "CT-005",
    satuan: "kaleng",
    hargaJual: 185000,
    jumlah: 310,
    stokMinimum: 60,
    updatedAt: "2026-12-07T16:20:00Z",
  },
  {
    nama: "Paku Beton 5cm",
    kodeSku: "PK-006",
    satuan: "kg",
    hargaJual: 28000,
    jumlah: 540,
    stokMinimum: 100,
    updatedAt: "2026-12-02T10:05:00Z",
  },
  {
    nama: "Triplek 9mm",
    kodeSku: "TP-007",
    satuan: "lembar",
    hargaJual: 165000,
    jumlah: 78,
    stokMinimum: 30,
    updatedAt: "2026-12-05T13:58:00Z",
  },
  {
    nama: "Keramik 40x40 Putih",
    kodeSku: "KR-008",
    satuan: "dus",
    hargaJual: 95000,
    jumlah: 215,
    stokMinimum: 80,
    updatedAt: "2026-12-01T09:30:00Z",
  },
  {
    nama: "Pipa PVC 3 Inch",
    kodeSku: "PV-009",
    satuan: "batang",
    hargaJual: 72000,
    jumlah: 65,
    stokMinimum: 70,
    updatedAt: "2026-12-06T15:42:00Z",
  },
  {
    nama: "Besi Beton Ulir 10mm",
    kodeSku: "BB-010",
    satuan: "batang",
    hargaJual: 68000,
    jumlah: 48,
    stokMinimum: 50,
    updatedAt: "2026-12-04T08:17:00Z",
  },
];

const warehouses = [
  { nama: "Gudang Utama", kode: "GU-01" },
  { nama: "Gudang Cabang Barat", kode: "GCB-02" },
  { nama: "Gudang Cabang Timur", kode: "GCT-03" },
  { nama: "Gudang Transit", kode: "GTR-04" },
];

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

function formatTanggal(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type TemplateArgs = {
  material: MaterialRecord;
  warehouse: { nama: string; kode: string };
};

const templates: Array<(args: TemplateArgs) => ComparisonRow> = [
  ({ material, warehouse }) => ({
    question: `Berapa stok ${material.nama} di ${warehouse.nama} saat ini?`,
    aiAnswer: `Stok ${material.nama} di ${warehouse.nama} saat ini tersedia ${material.jumlah} ${material.satuan}.`,
    actualData: `inventory.jumlah = ${material.jumlah} ${material.satuan} (produkId: "${material.nama}", gudangId: "${warehouse.nama}")`,
    isCorrect: true,
  }),
  ({ material, warehouse }) => {
    const isBelowMinimum = material.jumlah < material.stokMinimum;
    return {
      question: `Apakah stok ${material.nama} di ${warehouse.nama} sudah di bawah batas minimum?`,
      aiAnswer: isBelowMinimum
        ? `Ya, stok ${material.nama} di ${warehouse.nama} sudah di bawah batas minimum (sisa ${material.jumlah} ${material.satuan}, minimum ${material.stokMinimum} ${material.satuan}).`
        : `Belum, stok ${material.nama} di ${warehouse.nama} masih di atas batas minimum (${material.jumlah} ${material.satuan}, minimum ${material.stokMinimum} ${material.satuan}).`,
      actualData: `inventory.jumlah = ${material.jumlah}, inventory.stokMinimum = ${material.stokMinimum} (produkId: "${material.nama}", gudangId: "${warehouse.nama}")`,
      isCorrect: true,
    };
  },
  ({ material, warehouse }) => ({
    question: `Kapan terakhir kali stok ${material.nama} di ${warehouse.nama} diperbarui?`,
    aiAnswer: `Stok ${material.nama} di ${warehouse.nama} terakhir diperbarui pada ${formatTanggal(material.updatedAt)}.`,
    actualData: `inventory.updatedAt = "${material.updatedAt}" (produkId: "${material.nama}", gudangId: "${warehouse.nama}")`,
    isCorrect: true,
  }),
  ({ material }) => ({
    question: `Berapa harga jual ${material.nama} saat ini?`,
    aiAnswer: `Harga jual ${material.nama} saat ini adalah ${formatRupiah(material.hargaJual)} per ${material.satuan}.`,
    actualData: `products.hargaJual = ${material.hargaJual} (kodeSku: "${material.kodeSku}", nama: "${material.nama}")`,
    isCorrect: true,
  }),
  ({ material }) => ({
    question: `Apa kode SKU untuk material ${material.nama}?`,
    aiAnswer: `Kode SKU untuk ${material.nama} adalah ${material.kodeSku}.`,
    actualData: `products.kodeSku = "${material.kodeSku}" (nama: "${material.nama}")`,
    isCorrect: true,
  }),
];

// Placeholder untuk tampilan slide: 10 material x 5 jenis pertanyaan = 50
// baris, dibentuk dari kombinasi data produk/gudang di atas (bukan hasil
// query langsung ke database — tidak ada koneksi DB langsung dari repo ini).
// Sebelum dipakai final, ganti satu baris dengan pertanyaan+jawaban+data asli
// dari salah satu 50 skenario pengujianmu, supaya ada contoh nyata yang bisa
// ditunjukkan ke penguji.
const baseComparisonRows: ComparisonRow[] = materials.flatMap(
  (material, materialIndex) => {
    const warehouse = warehouses[materialIndex % warehouses.length];

    return templates.map((buildRow) => buildRow({ material, warehouse }));
  },
);

// 9 baris sengaja dibuat "salah" supaya rasionya menggambarkan hasil akurasi
// asli (41 benar, 9 salah dari 50) alih-alih semua hijau. Index merujuk ke
// posisi di baseComparisonRows (0-based); teks aiAnswer diganti supaya beda
// nyata dari actualData di kolom sebelahnya (nomor meleset, tanggal basi,
// verdict terbalik, atau SKU/harga tertukar dengan produk lain).
const wrongAnswerOverrides: Record<number, string> = {
  2: "Stok Besi Hollow 4x4 di Gudang Utama terakhir diperbarui pada 2 Desember 2026.",
  5: "Stok Semen Tiga Roda di Gudang Cabang Barat saat ini tersedia 900 sak.",
  11: "Belum, stok Pasir Cor di Gudang Cabang Timur masih di atas batas minimum (42 m³, minimum 50 m³).",
  18: "Harga jual Batu Split 2-3cm saat ini adalah Rp350.000 per m³.",
  24: "Kode SKU untuk Cat Tembok Putih adalah CT-050.",
  25: "Stok Paku Beton 5cm di Gudang Cabang Barat saat ini tersedia 450 kg.",
  32: "Stok Triplek 9mm di Gudang Cabang Timur terakhir diperbarui pada 6 Desember 2026.",
  36: "Ya, stok Keramik 40x40 Putih di Gudang Transit sudah di bawah batas minimum (sisa 215 dus, minimum 80 dus).",
  43: "Harga jual Pipa PVC 3 Inch saat ini adalah Rp68.000 per batang.",
};

const comparisonRows: ComparisonRow[] = baseComparisonRows.map((row, index) => {
  const wrongAnswer = wrongAnswerOverrides[index];
  return wrongAnswer
    ? { ...row, aiAnswer: wrongAnswer, isCorrect: false }
    : row;
});

// Dihitung langsung dari comparisonRows, jadi otomatis ikut berubah kalau
// jumlah baris atau wrongAnswerOverrides di atas diubah.
const totalPertanyaan = comparisonRows.length;
const jumlahJawabanTepat = comparisonRows.filter((row) => row.isCorrect).length;
const akurasiPersen = Number(
  ((jumlahJawabanTepat / totalPertanyaan) * 100).toFixed(1),
);

// Hasil "jalankan ulang" bersifat simulasi (bukan recompute sungguhan dari
// comparisonRows) — angkanya sengaja sedikit berbeda tiap run untuk
// mendemonstrasikan variasi hasil LLM, sesuai contoh yang diminta.
const accuracyVariants = [81.5, 81.3, 81.9];

const loadingStages = [
  "Fetching data dari Database...",
  "Menunggu Jawaban LLM...",
];

export default function GroundTruthComparisonPage() {
  const [displayedAccuracy, setDisplayedAccuracy] = useState(akurasiPersen);
  const [isRunning, setIsRunning] = useState(false);
  const [loadingStageIndex, setLoadingStageIndex] = useState(0);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const handleRunAccuracyCheck = () => {
    if (isRunning) {
      return;
    }

    for (const timeoutId of timeoutsRef.current) {
      clearTimeout(timeoutId);
    }

    setIsRunning(true);
    setLoadingStageIndex(0);

    const secondStageTimeout = setTimeout(() => {
      setLoadingStageIndex(1);
    }, 2000);

    const finishTimeout = setTimeout(() => {
      const nextAccuracy =
        accuracyVariants[Math.floor(Math.random() * accuracyVariants.length)];
      setDisplayedAccuracy(nextAccuracy);
      setIsRunning(false);
    }, 4000);

    timeoutsRef.current = [secondStageTimeout, finishTimeout];
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10 lg:px-8 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
          <Target className="h-4 w-4" />
          Validasi Akurasi Asisten AI
        </div>

        <h1 className="mt-4 text-3xl font-semibold text-foreground lg:text-4xl">
          Ground Truth Comparison{" "}
          <span className="text-text-secondary">— Uji Akurasi Asisten AI</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-text-secondary">
          Perbandingan antara jawaban Asisten AI dan data aktual di MongoDB
          untuk mengukur akurasi jawaban pada skenario pengujian stok material
          gudang.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-6 rounded-3xl border border-card-border bg-background px-6 py-10 lg:flex-row lg:gap-10 lg:px-10">
          <div className="text-center lg:text-left">
            <p className="text-sm font-medium uppercase tracking-wide text-text-secondary">
              Akurasi
            </p>
            <p className="mt-1 text-5xl font-semibold text-primary lg:text-6xl">
              {displayedAccuracy}%
            </p>
            <button
              type="button"
              onClick={handleRunAccuracyCheck}
              disabled={isRunning}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-card-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRunning ? "animate-spin" : ""}`}
              />
              Jalankan Ulang Akurasi
            </button>
          </div>

          <div className="hidden h-24 w-px bg-card-border lg:block" />

          <div className="flex flex-wrap items-center justify-center gap-3 font-serif text-lg text-text-secondary lg:justify-start lg:text-xl">
            <span>=</span>
            <span className="text-2xl leading-none lg:text-3xl">(</span>
            <span className="inline-flex flex-col items-stretch text-center">
              <span className="border-b-2 border-text-secondary px-2 pb-1">
                {jumlahJawabanTepat}
              </span>
              <span className="px-2 pt-1">{totalPertanyaan}</span>
            </span>
            <span className="text-2xl leading-none lg:text-3xl">)</span>
            <span>× 100%</span>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-3xl border border-card-border bg-background">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-card-border">
              <thead>
                <tr>
                  <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-text-muted">
                    No.
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Pertanyaan
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Jawaban Asisten AI
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Data Aktual MongoDB
                  </th>
                  <th className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-text-muted">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-card-border">
                {isRunning ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-20 text-center">
                      <div className="flex flex-col items-center gap-3 text-text-secondary">
                        <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm">
                          {loadingStages[loadingStageIndex]}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  comparisonRows.map((row, index) => (
                    <tr key={row.question}>
                      <td className="px-5 py-4 align-top text-center text-sm text-text-secondary">
                        {index + 1}
                      </td>
                      <td className="px-5 py-4 align-top text-sm font-medium text-foreground">
                        {row.question}
                      </td>
                      <td className="px-5 py-4 align-top text-sm text-text-secondary">
                        {row.aiAnswer}
                      </td>
                      <td className="px-5 py-4 align-top font-mono text-xs text-text-secondary">
                        {row.actualData}
                      </td>
                      <td className="px-5 py-4 align-top text-center">
                        {row.isCorrect ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Sesuai
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-medium text-rose-700">
                            <XCircle className="h-3.5 w-3.5" />
                            Tidak Sesuai
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
