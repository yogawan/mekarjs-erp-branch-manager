import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-4">
      <h1 className="text-8xl font-bold text-primary mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-2">Halaman Tidak Ditemukan</h2>
      <p className="text-text-secondary mb-8 text-center max-w-md">
        Maaf, halaman yang kamu cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/dashboard-keuangan"
        className="px-6 py-3 bg-primary text-white font-medium rounded-full hover:bg-yellow-500 transition"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
