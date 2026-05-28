# Ringkasan Screen Aplikasi MekarJS ERP Branch Manager End User

Dokumen ini merangkum seluruh screen user-facing yang ada di folder `app/` selain `app/api/`.

- Total screen yang teridentifikasi: 50 halaman.
- Cakupan modul: autentikasi, keuangan, pengadaan material, penjualan dan order, persediaan dan gudang, SDM, profil, AI assistant, dan manajemen website.
- Pola umum aplikasi: hampir semua halaman setelah login memakai sidebar desktop, bottom navigation di mobile, toggle tema, state loading/error/empty, dan navigasi berbasis route detail atau update.

## Catatan Umum Lintas Screen

- Halaman login adalah satu-satunya screen tanpa sidebar.
- Banyak modul memakai pola list -> create -> detail -> update, tetapi ada pengecualian penting:
  - `kelola-pembeli-material/[id]/update` hanya untuk mengubah status akun pembeli, bukan mengedit seluruh profil.
  - `kelola-status-orderan-pembeli-material/[id]/update` hanya untuk mengubah status pengiriman order.
  - `sistem-manajemen-website/[id]/update` dipakai untuk mode edit dan mode create pertama dengan path `/sistem-manajemen-website/new/update`.
- Sebagian besar halaman list menyediakan statistik ringkas di header, pencarian, filter, sorting, dan CTA menuju create page.

## 1. Autentikasi

### `/`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="min-h-screen grid md:grid-cols-2 overflow-hidden">
        {/* Dark Mode Toggle - Fixed Position */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="fixed top-6 right-6 z-50"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="p-3 bg-card-bg rounded-full shadow-lg hover:shadow-xl transition-all border border-card-border"
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon className="w-6 h-6 text-text-secondary" />
            ) : (
              <Sun className="w-6 h-6 text-yellow-500" />
            )}
          </motion.button>
        </motion.div>
  
        {/* Left - Login Form */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="bg-background flex items-center justify-center px-4 py-8 relative"
        >
          {/* Animated Background Gradient */}
          <motion.div
            animate={{
              background: [
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Login.
- Tujuan: pintu masuk pengguna ke aplikasi ERP.
- Fitur utama: form email dan password; toggle lihat atau sembunyikan password; submit login melalui server action; indikator proses saat submit; pesan error login; toggle tema; animasi transisi pada landing screen.
- Catatan: blok overview profit cabang dan kurs mata uang ada di kode, tetapi saat ini tidak aktif karena dikomentari.

## 2. Keuangan dan Akuntansi

### `/dashboard-keuangan`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 space-y-6 p-4 lg:ml-64 lg:p-8">
          <section className="overflow-hidden rounded-3xl border border-card-border bg-background">
            <div className="flex flex-col gap-8 border-b border-card-border px-6 py-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                  <BarChart3 className="h-4 w-4" />
                  Dashboard Keuangan Cabang
                </div>
                <h1 className="mt-4 text-3xl font-semibold text-foreground lg:text-4xl">
                  Ringkasan finance berbasis analytics terbaru
                </h1>
                <p className="mt-3 text-sm leading-6 text-text-secondary lg:text-base">
                  Endpoint analytics dipakai untuk ringkasan dan tren, sementara
                  endpoint finance dipakai untuk detail operasional per tab.
                </p>
                <div className="mt-4 flex flex-wrap gap-3 text-sm text-text-secondary">
                  <span className="rounded-full bg-background border border-card-border px-3 py-1.5">
                    Rentang aktif: {activeTimeframe.label}
                  </span>
                  <span className="rounded-full bg-background border border-card-border px-3 py-1.5">
                    Group by: {activeGroupBy.label}
                  </span>
                  <span className="rounded-full bg-background border border-card-border px-3 py-1.5">
                    Detail: {startDate} s.d. {endDate}
                  </span>
                </div>
              </div>
  
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowCurrency((currentValue) => !currentValue)}
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Dashboard Keuangan.
- Tujuan: memantau performa keuangan cabang dalam satu dashboard analitik.
- Fitur utama: kartu KPI keuangan; tab detail `Ringkasan`, `Arus Kas`, `Pembayaran`, `Pemasukan`, dan `Pengeluaran`; filter rentang waktu `7 hari`, `30 hari`, `90 hari`, `1 tahun`; grouping `harian`, `mingguan`, `bulanan`; toggle tampil atau sembunyikan nominal; refresh data manual; chart analytics; ringkasan status pembayaran; loading dan empty state untuk blok data.

## 3. Pengadaan Material

### `/kelola-pemasok-material`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Kelola Pemasok Material
              </h1>
              <p className="text-gray-600 mt-1">
                Manajemen data pemasok dan supplier material
              </p>
            </div>
            <Link
              href="/kelola-pemasok-material/create"
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Pemasok
            </Link>
          </div>
  
          {errorMessage ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
              <p className="text-sm font-semibold">Gagal memuat data pemasok</p>
              <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-background p-5 rounded-3xl border border-card-border">
                  <div className="flex items-center gap-2 mb-1">
                    <Building2 className="w-4 h-4 text-text-secondary" />
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Kelola Pemasok Material.
- Tujuan: melihat dan memfilter master data pemasok material.
- Fitur utama: statistik pemasok aktif dan nonaktif; pencarian nama perusahaan, email, kontak, atau material; filter status aktif atau nonaktif; sorting terbaru, terlama, nama A-Z, nama Z-A, dan material terbanyak; kartu supplier berisi status, kontak, email, dan daftar material; aksi detail dan ubah.

### `/kelola-pemasok-material/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Building2 className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Tambah Pemasok Material Baru
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Daftarkan pemasok material baru ke sistem
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tambah Pemasok Material.
- Tujuan: membuat data pemasok baru.
- Fitur utama: form nama perusahaan, email, telepon, alamat perusahaan, daftar material yang disuplai, dan status aktif; picker material dengan add atau remove; validasi minimal nama perusahaan; feedback sukses atau gagal lalu redirect ke daftar pemasok.

### `/kelola-pemasok-material/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/kelola-pemasok-material"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Pemasok</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Pemasok Material
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap pemasok material
            </p>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Company Card */}
              <div className="bg-background rounded-3xl p-6 border border-card-border">
                <div className="flex items-center gap-2 mb-4">
                  <Building2 className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Informasi Perusahaan
                  </h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary">Nama Perusahaan</p>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Pemasok Material.
- Tujuan: melihat profil lengkap satu pemasok.
- Fitur utama: tampilan nama perusahaan, status aktif, kontak, email, alamat, dan material yang disuplai; ringkasan jumlah material yang dipasok; tombol kembali; akses ke halaman update.

### `/kelola-pemasok-material/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Building2 className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Edit Pemasok Material
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Perbarui data pemasok material
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Ubah Pemasok Material.
- Tujuan: memperbarui data pemasok yang sudah ada.
- Fitur utama: memuat data supplier existing; mengubah nama perusahaan, email, telepon, alamat, daftar material, dan status aktif; validasi field utama; feedback sukses atau gagal lalu redirect kembali ke list.

### `/catat-pembelian`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Catat Pembelian
              </h1>
              <p className="text-gray-600 mt-1">
                Manajemen data pembelian material dari supplier
              </p>
            </div>
            <Link
              href="/catat-pembelian/create"
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Pembelian
            </Link>
          </div>
  
          {errorMessage ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
              <p className="text-sm font-semibold">Gagal memuat pembelian</p>
              <p className="mt-2 text-sm text-red-700">{errorMessage}</p>
              <Link
                href="/catat-pembelian"
                className="mt-4 inline-flex items-center rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Coba Lagi
              </Link>
            </div>
          ) : (
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Catat Pembelian Material.
- Tujuan: memantau transaksi pembelian material dari pemasok.
- Fitur utama: statistik jumlah transaksi, total nilai pembelian, dan material unik; pencarian nama material atau supplier; sorting terbaru, terlama, harga tertinggi, dan harga terendah; kartu transaksi berisi material, supplier, jumlah, harga per unit, total harga, dan tanggal; aksi detail dan ubah; empty state dengan CTA tambah pembelian.

### `/catat-pembelian/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <ShoppingCart className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Catat Pembelian Baru
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Tambahkan transaksi pembelian material dari supplier
                  </p>
                </div>
              </div>
            </div>
  
            {initialLoadError ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900">
                <p className="font-semibold">Gagal memuat form pembelian</p>
                <p className="mt-1 text-sm text-red-700">{initialLoadError}</p>
              </div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tambah Pembelian Material.
- Tujuan: mencatat transaksi pembelian material baru.
- Fitur utama: pemilih supplier beserta preview email, kontak, dan alamat; input nama material, unit, harga per unit, dan jumlah; kalkulasi total harga otomatis; validasi field wajib; submit lalu redirect ke daftar pembelian.

### `/catat-pembelian/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/catat-pembelian"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Pembelian</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Pembelian
            </h1>
            <p className="text-gray-600 mt-1">
              Informasi lengkap transaksi pembelian material
            </p>
          </div>
  
          {error && (
            <div className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-red-900">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Terjadi kesalahan</p>
                  <p className="mt-1 text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Pembelian Material.
- Tujuan: melihat rincian lengkap satu transaksi pembelian.
- Fitur utama: blok informasi material; blok informasi supplier; ringkasan harga, jumlah, dan tanggal transaksi; state loading dan error; tombol kembali; aksi hapus transaksi dengan konfirmasi browser.

### `/catat-pembelian/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <ShoppingCart className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Edit Pembelian
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Perbarui data transaksi pembelian material
                  </p>
                </div>
              </div>
            </div>
  
            {initialLoadError ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900">
                <p className="font-semibold">Gagal memuat form pembaruan</p>
                <p className="mt-1 text-sm text-red-700">{initialLoadError}</p>
              </div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Ubah Pembelian Material.
- Tujuan: memperbarui transaksi pembelian yang sudah tersimpan.
- Fitur utama: memuat data transaksi existing; mengubah supplier, nama material, unit, harga per unit, dan jumlah; kalkulasi total harga; validasi input; simpan perubahan lalu redirect ke daftar pembelian.

### `/catat-permintaan-material`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Catat Permintaan Material
              </h1>
              <p className="text-gray-600 mt-1">
                Catat permintaan produk berdasarkan data historis
              </p>
            </div>
            <Link
              href="/catat-permintaan-material/create"
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              Catat Permintaan Baru
            </Link>
          </div>
  
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm">Total Catatan</p>
              <p className="text-2xl font-bold text-foreground">
                {totalForecasts}
              </p>
            </div>
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <div className="flex items-center gap-2 mb-1">
                <Warehouse className="w-4 h-4 text-text-secondary" />
                <p className="text-text-secondary text-sm">Total Stok Saat Ini</p>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Catat Permintaan Material.
- Tujuan: memonitor forecast kebutuhan material dan kebutuhan restock.
- Fitur utama: statistik total forecast, total stok saat ini, total permintaan diprediksi, dan rerata demand; pencarian nama produk, SKU, atau gudang; filter periode `harian`, `mingguan`, `bulanan`; sorting terbaru, terlama, permintaan tertinggi, permintaan terendah, dan prioritas restock; badge periode; indikator selisih stok versus permintaan; aksi detail dan ubah.

### `/catat-permintaan-material/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Catat Permintaan Produk Baru
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Catat permintaan produk berdasarkan prediksi
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tambah Forecast Permintaan Material.
- Tujuan: membuat data prediksi kebutuhan material.
- Fitur utama: pilih produk dan gudang; input stok saat ini, permintaan diprediksi, periode, dan tanggal prediksi; validasi angka dan field wajib; submit forecast baru lalu redirect ke daftar forecast.

### `/catat-permintaan-material/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/catat-permintaan-material"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Permintaan</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Permintaan Produk
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap prediksi permintaan produk
            </p>
          </div>
  
          {error && (
            <div className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-red-900">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Terjadi kesalahan</p>
                  <p className="mt-1 text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Forecast Permintaan Material.
- Tujuan: melihat rincian lengkap satu data forecast.
- Fitur utama: tampilan produk dan gudang terkait; nilai stok saat ini, permintaan diprediksi, periode, dan tanggal prediksi; indikator apakah stok masih aman atau perlu restock; informasi selisih stok terhadap permintaan; tombol kembali dan akses ke halaman update.

### `/catat-permintaan-material/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Edit Permintaan Produk
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Perbarui data prediksi permintaan produk
                  </p>
                </div>
              </div>
            </div>
  
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">
                    Forecast inventori berhasil diperbarui!
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Ubah Forecast Permintaan Material.
- Tujuan: memperbarui data prediksi kebutuhan material.
- Fitur utama: memuat forecast yang dipilih; mengubah produk, gudang, stok saat ini, permintaan diprediksi, periode, dan tanggal prediksi; validasi field wajib; simpan perubahan lalu kembali ke daftar forecast.

## 4. Penjualan dan Pemesanan

### `/kelola-pembeli-material`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Kelola Pembeli Material
              </h1>
              <p className="text-text-secondary mt-1">
                Manajemen data pelanggan dan pembeli material
              </p>
            </div>
            <Link
              href="/kelola-pembeli-material/create"
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Pembeli
            </Link>
          </div>
  
          {errorMessage ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
              <p className="text-sm font-semibold">Gagal memuat data pembeli</p>
              <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-background border border-card-border p-5 rounded-3xl">
                  <p className="text-text-secondary text-sm">Total Pembeli</p>
                  <p className="text-2xl font-bold text-foreground">
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Kelola Pembeli Material.
- Tujuan: memantau daftar pembeli atau customer yang terdaftar.
- Fitur utama: statistik pembeli aktif dan nonaktif; pencarian nama atau email pembeli; filter semua status, aktif, atau nonaktif; sorting terbaru dan terlama; kartu customer berisi nama, email, alamat, dan status; reset filter; aksi detail dan ubah status akun.

### `/kelola-pembeli-material/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Tambah Pembeli Material Baru
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Buat akun pembeli material baru
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tambah Pembeli Material.
- Tujuan: membuat akun pembeli baru.
- Fitur utama: form nama, email, password, dan alamat; validasi format email; validasi password minimal 8 karakter; submit pembuatan akun customer; feedback error atau sukses lalu redirect ke daftar pembeli.

### `/kelola-pembeli-material/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/kelola-pembeli-material"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Pembeli</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Pembeli Material
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap pembeli material
            </p>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Customer Info Card */}
              <div className="bg-background rounded-3xl p-6 border border-card-border">
                <div className="flex items-center gap-2 mb-4">
                  <User className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Informasi Pembeli
                  </h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary">Nama Lengkap</p>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Pembeli Material.
- Tujuan: melihat profil ringkas pembeli.
- Fitur utama: tampilan nama, email, alamat, dan status akun; ringkasan status aktif atau tidak aktif; tombol kembali; akses ke halaman update status akun.

### `/kelola-pembeli-material/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Ubah Status Akun Pembeli
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Aktifkan atau nonaktifkan akun pembeli material
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Ubah Status Pembeli Material.
- Tujuan: mengaktifkan atau menonaktifkan akun pembeli.
- Fitur utama: memuat data pembeli existing secara read-only untuk nama, email, dan alamat; toggle status akun aktif atau tidak aktif; simpan perubahan status; feedback sukses atau gagal; redirect kembali ke daftar pembeli.

### `/catat-penjualan`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Catat Penjualan
              </h1>
              <p className="text-gray-600 mt-1">
                Manajemen data penjualan produk kepada pelanggan
              </p>
            </div>
            <Link
              href="/catat-penjualan/create"
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Penjualan
            </Link>
          </div>
  
          {errorMessage ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
              <p className="text-sm font-semibold">Gagal memuat penjualan</p>
              <p className="mt-2 text-sm text-red-700">{errorMessage}</p>
              <Link
                href="/catat-penjualan"
                className="mt-4 inline-flex items-center rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Coba Lagi
              </Link>
            </div>
          ) : (
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Catat Penjualan Material.
- Tujuan: memantau transaksi penjualan material ke pembeli.
- Fitur utama: statistik jumlah transaksi, total pendapatan, dan produk unik; pencarian nama produk, SKU, atau pelanggan; sorting terbaru, terlama, harga tertinggi, dan harga terendah; kartu transaksi berisi produk, pelanggan, jumlah, harga satuan, total harga, dan tanggal; aksi detail dan ubah; empty state dengan CTA tambah penjualan.

### `/catat-penjualan/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <ShoppingCart className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Catat Penjualan Baru
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Tambahkan transaksi penjualan produk ke pelanggan
                  </p>
                </div>
              </div>
            </div>
  
            {initialLoadError ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900">
                <p className="font-semibold">Gagal memuat form penjualan</p>
                <p className="mt-1 text-sm text-red-700">{initialLoadError}</p>
              </div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tambah Penjualan Material.
- Tujuan: mencatat transaksi penjualan baru.
- Fitur utama: pemilih pelanggan dengan preview email dan alamat; pemilih produk dengan preview SKU, harga jual, dan satuan; input jumlah; kalkulasi total otomatis; validasi customer, produk, dan jumlah; submit lalu redirect ke daftar penjualan.

### `/catat-penjualan/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/catat-penjualan"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Penjualan</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Penjualan
            </h1>
            <p className="text-gray-600 mt-1">
              Informasi lengkap transaksi penjualan produk
            </p>
          </div>
  
          {error && (
            <div className="mb-6 rounded-3xl border border-red-200 bg-red-50 p-4 text-red-900">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Terjadi kesalahan</p>
                  <p className="mt-1 text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Penjualan Material.
- Tujuan: melihat rincian lengkap satu transaksi penjualan.
- Fitur utama: blok data pelanggan dan produk; detail jumlah, harga satuan, total harga, dan tanggal; ekspor invoice PDF dengan `jsPDF` dan `autoTable`; tombol kembali; aksi hapus transaksi dengan konfirmasi; loading dan error state.

### `/catat-penjualan/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <ShoppingCart className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Edit Penjualan
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Perbarui data transaksi penjualan
                  </p>
                </div>
              </div>
            </div>
  
            {initialLoadError ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900">
                <p className="font-semibold">Gagal memuat form pembaruan</p>
                <p className="mt-1 text-sm text-red-700">{initialLoadError}</p>
              </div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Ubah Penjualan Material.
- Tujuan: memperbarui data transaksi penjualan.
- Fitur utama: memuat transaksi existing; mengubah customer, produk, dan jumlah; menghitung ulang total transaksi; validasi input; simpan perubahan lalu redirect ke daftar penjualan.

### `/kelola-status-orderan-pembeli-material`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Kelola Status Orderan
              </h1>
              <p className="text-text-secondary mt-1">
                Manajemen orderan pembeli material
              </p>
            </div>
          </div>
  
          {/* Order List with Filters and Pagination */}
          <OrderListClient />
        </main>
      </div>
    );
  ```
- Nama screen: Kelola Status Orderan.
- Tujuan: memonitor status pengiriman dan pembayaran order pembeli.
- Fitur utama: load data order dari API dengan pagination; pencarian cepat berbasis parameter pelanggan yang dikirim ke API; filter status order dan status pembayaran; pilihan limit 10, 20, atau 50 item per halaman; badge status order dan payment; kartu order dengan nominal, customer, produk, detail, dan aksi ubah status pengiriman; reset filter dan handling error.

### `/kelola-status-orderan-pembeli-material/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/kelola-status-orderan-pembeli-material"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Order</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">Detail Order</h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap pesanan material
            </p>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Info Card */}
              <div className="bg-background rounded-3xl p-6 border border-card-border">
                <div className="flex items-center gap-2 mb-4">
                  <ShoppingCart className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Informasi Order
                  </h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary">Order ID</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Hash className="w-4 h-4 text-text-muted" />
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Status Orderan.
- Tujuan: melihat informasi lengkap satu order.
- Fitur utama: tampilan status order dan status pembayaran; badge status; data customer, produk, nominal, dan metadata waktu update; tombol kembali; shortcut ke halaman update status.

### `/kelola-status-orderan-pembeli-material/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/20 rounded-2xl">
                  <Truck className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Update Status Order
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Perbarui status pengiriman material
                  </p>
                </div>
              </div>
            </div>
  
            {/* Order Info Summary */}
            {order && (
              <div className="bg-primary/10 border border-primary/30 rounded-2xl p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Update Status Orderan.
- Tujuan: memperbarui status pengiriman order.
- Fitur utama: memuat order yang dipilih; dropdown status pengiriman dari `diproses` sampai `selesai`; preview label dan deskripsi status terpilih; submit perubahan status; feedback sukses atau gagal; redirect ke daftar order.

## 5. Persediaan dan Gudang

### `/kelola-material`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Kelola Material
              </h1>
              <p className="text-gray-600 mt-1">
                Manajemen data material stone crusher
              </p>
            </div>
            <Link
              href="/kelola-material/create"
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Material
            </Link>
          </div>
  
          {errorMessage ? (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
              <p className="text-sm font-semibold">Gagal memuat data material</p>
              <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
            </div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-background p-5 rounded-3xl border border-card-border">
                  <div className="flex items-center gap-2 mb-1">
                    <Package className="w-4 h-4 text-text-secondary" />
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Kelola Material.
- Tujuan: memantau master data material atau produk per cabang.
- Fitur utama: statistik total material, material aktif, dan material nonaktif; pencarian nama, SKU, deskripsi, atau cabang; filter status aktif atau nonaktif; sorting terbaru, terlama, nama A-Z, harga tertinggi, dan harga terendah; filter cabang melalui query param; kartu material berisi nama, status, SKU, cabang, deskripsi, satuan, dan harga jual; aksi detail dan ubah.

### `/kelola-material/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Package className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Tambah Material Baru
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Buat material stone crusher baru
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tambah Material.
- Tujuan: membuat master data material baru.
- Fitur utama: form nama material, kode SKU, deskripsi, satuan, harga jual, dan toggle status aktif; `cabangId` diambil dari profil kepala cabang yang login; validasi field wajib dan harga; submit pembuatan material lalu redirect ke daftar material.

### `/kelola-material/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/kelola-material"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Material</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Material
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap material stone crusher
            </p>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Product Info Card */}
              <div className="bg-background rounded-3xl p-6 border border-card-border">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Informasi Material
                  </h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary">Nama Material</p>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Material.
- Tujuan: melihat profil lengkap satu material.
- Fitur utama: tampilan nama, SKU, deskripsi, satuan, harga jual, status aktif, dan cabang pemilik; tombol kembali; akses ke halaman update.

### `/kelola-material/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Package className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Edit Material
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Perbarui data material stone crusher
                  </p>
                </div>
              </div>
            </div>
  
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">
                    Material berhasil diperbarui!
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Ubah Material.
- Tujuan: memperbarui master data material.
- Fitur utama: memuat data material existing; mengubah nama, SKU, deskripsi, satuan, harga jual, status aktif, dan relasi cabang sesuai data; validasi input; simpan perubahan lalu kembali ke daftar material.

### `/kelola-warehouse`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Kelola Warehouse
              </h1>
              <p className="text-text-secondary mt-1">
                Manajemen data gudang penyimpanan
              </p>
            </div>
            <Link
              href="/kelola-warehouse/create"
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Warehouse
            </Link>
          </div>
  
          <WarehouseListClient
            initialWarehouses={warehouses}
            loadError={loadError}
          />
        </main>
      </div>
    );
  ```
- Nama screen: Kelola Warehouse.
- Tujuan: memantau daftar gudang yang tersedia.
- Fitur utama: statistik total warehouse dan variasi alamat; pencarian nama, kode, atau alamat warehouse; sorting terbaru, terlama, nama A-Z, dan nama Z-A; kartu gudang menampilkan nama, kode, alamat, dan deskripsi singkat; aksi detail dan ubah.

### `/kelola-warehouse/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Warehouse className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Tambah Warehouse Baru
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Buat warehouse baru untuk cabang
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tambah Warehouse.
- Tujuan: membuat data gudang baru.
- Fitur utama: form nama warehouse, kode warehouse, alamat, dan deskripsi; validasi field wajib; submit data warehouse baru lalu redirect ke daftar gudang.

### `/kelola-warehouse/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <div className="mb-6">
            <Link
              href="/kelola-warehouse"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Warehouse</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Warehouse
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap warehouse cabang
            </p>
          </div>
  
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-background rounded-3xl p-6 border border-card-border">
                <div className="flex items-center gap-2 mb-4">
                  <Warehouse className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Informasi Warehouse
                  </h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary">Nama Warehouse</p>
                    <p className="text-lg font-semibold text-foreground mt-1">
                      {warehouse.nama}
                    </p>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Warehouse.
- Tujuan: melihat informasi lengkap satu gudang.
- Fitur utama: tampilan nama, kode, alamat, dan deskripsi gudang; state loading atau error; tombol kembali; akses ke halaman update.

### `/kelola-warehouse/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Warehouse className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Edit Warehouse
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Perbarui data warehouse cabang
                  </p>
                </div>
              </div>
            </div>
  
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-semibold text-green-900">
                    Warehouse berhasil diperbarui!
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Ubah Warehouse.
- Tujuan: memperbarui informasi gudang yang sudah ada.
- Fitur utama: memuat data gudang existing; mengubah nama, kode, alamat, dan deskripsi; validasi field wajib; simpan perubahan lalu redirect ke daftar warehouse.

### `/kelola-inventory`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Kelola Inventory
              </h1>
              <p className="text-gray-600 mt-1">
                Manajemen stok barang di gudang
              </p>
            </div>
            <Link
              href="/kelola-inventory/create"
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Tambah Inventory
            </Link>
          </div>
  
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm">Total Item</p>
              <p className="text-2xl font-bold text-foreground">
                {inventories.length}
              </p>
            </div>
            <div className="bg-background p-5 rounded-3xl border border-card-border">
              <p className="text-text-secondary text-sm">Total Stok</p>
              <p className="text-2xl font-bold text-primary">{totalItems}</p>
            </div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Kelola Inventory.
- Tujuan: memantau stok material per produk dan gudang.
- Fitur utama: statistik total stok, item stok rendah, dan jumlah gudang unik; pencarian nama produk, SKU, atau gudang; filter status stok `Stok Aman`, `Stok Menipis`, dan `Perlu Restock`; sorting terbaru, terlama, stok tertinggi, stok terendah, dan prioritas item paling perlu restock; indikator warna berdasarkan rasio `jumlah` terhadap `stokMinimum`; kartu inventory berisi produk, gudang, jumlah stok, dan stok minimum; aksi detail dan ubah.

### `/kelola-inventory/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Package className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Tambah Inventory Baru
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Buat inventory baru untuk produk di gudang
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tambah Inventory.
- Tujuan: membuat record stok baru untuk kombinasi produk dan gudang.
- Fitur utama: pilih produk dan gudang; input jumlah stok dan stok minimum; validasi kombinasi produk-gudang agar unik; preview warehouse yang sudah terpakai untuk produk terpilih; submit record inventory baru lalu redirect ke daftar inventory.

### `/kelola-inventory/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/kelola-inventory"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Inventory</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Inventory
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap inventory produk
            </p>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Product Info Card */}
              <div className="bg-background border border-card-border rounded-3xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Informasi Produk
                  </h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary">Nama Produk</p>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Inventory.
- Tujuan: melihat rincian stok untuk satu kombinasi produk dan gudang.
- Fitur utama: tampilan produk, SKU, gudang, jumlah stok, stok minimum, dan status stok; tombol kembali; akses ke halaman update; state loading dan error.

### `/kelola-inventory/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <Package className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Edit Inventory
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Perbarui data inventory
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Ubah Inventory.
- Tujuan: memperbarui stok inventory yang sudah ada.
- Fitur utama: memuat data inventory existing; mengubah produk, gudang, jumlah stok, dan stok minimum; validasi kombinasi baru agar tidak bentrok dengan inventory lain; simpan perubahan lalu redirect ke daftar inventory.

### `/lacak-perpindahan-inventory`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Lacak Perpindahan Inventory
              </h1>
              <p className="text-text-secondary mt-1">
                Monitor perpindahan barang antar gudang
              </p>
            </div>
            <Link
              href="/lacak-perpindahan-inventory/create"
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition"
            >
              <Plus className="w-5 h-5" />
              Catat Perpindahan Barang
            </Link>
          </div>
  
          <MovementListClient
            initialMovements={movements}
            loadError={loadError}
          />
        </main>
      </div>
    );
  ```
- Nama screen: Lacak Perpindahan Inventory.
- Tujuan: memantau mutasi stok masuk, keluar, dan transfer antargudang.
- Fitur utama: statistik total perpindahan, total kuantitas, jumlah produk berbeda, dan jumlah gudang terlibat; pencarian produk, SKU, atau nama gudang; filter tipe `MASUK`, `KELUAR`, `TRANSFER`; sorting terbaru, terlama, kuantitas terbesar, dan kuantitas terkecil; kartu movement menampilkan tipe, gudang asal atau tujuan, jumlah, tanggal, dan catatan bila ada; aksi detail dan ubah.

### `/lacak-perpindahan-inventory/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8 flex flex-col items-center justify-center min-h-screen">
          <div className="w-full max-w-3xl">
            {/* Header */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
              >
                <ArrowLeft className="w-5 h-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/20 rounded-2xl">
                  <ArrowRight className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Catat Perpindahan Barang
                  </h1>
                  <p className="text-text-secondary mt-1">
                    Catat perpindahan inventory antar gudang
                  </p>
                </div>
              </div>
            </div>
  
            {/* Success Message */}
            {success && (
              <div className="mb-6 bg-primary/20 border border-primary rounded-2xl p-4 flex items-center gap-3 shadow-sm">
                <CheckCircle className="w-6 h-6 text-primary" />
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tambah Perpindahan Inventory.
- Tujuan: mencatat mutasi stok baru.
- Fitur utama: pilih produk; pilih tipe perpindahan `MASUK`, `KELUAR`, atau `TRANSFER`; input gudang tunggal untuk `MASUK` dan `KELUAR`; input gudang asal dan tujuan untuk `TRANSFER`; validasi agar gudang asal dan tujuan tidak sama; input jumlah dan catatan opsional; submit lalu redirect ke daftar perpindahan.

### `/lacak-perpindahan-inventory/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <div className="mb-6">
            <Link
              href="/lacak-perpindahan-inventory"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Perpindahan</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Perpindahan Inventory
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap mutasi stok antar gudang
            </p>
          </div>
  
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-background rounded-3xl p-6 border border-card-border">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Informasi Produk
                  </h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary">Nama Produk</p>
                    <p className="text-lg font-semibold text-foreground mt-1">
                      {movement.produkId.nama}
                    </p>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Perpindahan Inventory.
- Tujuan: melihat rincian lengkap satu mutasi stok.
- Fitur utama: tampilan produk, tipe perpindahan, gudang terkait, jumlah, catatan, dan tanggal; tombol kembali; akses ke halaman update; loading atau error state.

### `/lacak-perpindahan-inventory/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 flex min-h-screen flex-col items-center justify-center p-4 lg:p-8">
          <div className="w-full max-w-3xl">
            <div className="mb-6">
              <button
                type="button"
                onClick={() => router.back()}
                className="mb-4 flex items-center gap-2 text-text-secondary transition hover:text-foreground"
              >
                <ArrowLeft className="h-5 w-5" />
                Kembali
              </button>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-primary/20 p-3">
                  <ArrowRight className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Edit Perpindahan Barang
                  </h1>
                  <p className="mt-1 text-text-secondary">
                    Perbarui data perpindahan inventory antar gudang
                  </p>
                </div>
              </div>
            </div>
  
            {success && (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-primary bg-primary/20 p-4 shadow-sm">
                <CheckCircle className="h-6 w-6 text-primary" />
                <div>
                  <p className="font-semibold text-foreground">
                    Perpindahan berhasil diperbarui!
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Ubah Perpindahan Inventory.
- Tujuan: memperbarui catatan mutasi stok yang sudah ada.
- Fitur utama: memuat data mutasi existing; mengubah tipe perpindahan, gudang terkait, jumlah, dan catatan; validasi khusus `TRANSFER` versus `MASUK` atau `KELUAR`; deskripsi kontekstual sesuai tipe; simpan perubahan lalu kembali ke daftar perpindahan.

## 6. Sumber Daya Manusia

### `/kelola-karyawan`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Kelola Karyawan
              </h1>
              <p className="text-gray-600 mt-1">
                Manajemen data karyawan perusahaan
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={createHref}
                className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-white transition hover:bg-yellow-600"
              >
                <Plus className="h-5 w-5" />
                Tambah Karyawan
              </Link>
              <Link
                href="/kelola-karyawan/presensi"
                className="flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
              >
                <ClipboardList className="w-5 h-5" />
                Absen Karyawan
              </Link>
            </div>
          </div>
  
          {shouldShowBranchFilter && (
            <div className="mb-6">
              <EmployeeBranchFilter
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Kelola Karyawan.
- Tujuan: memantau data karyawan per cabang.
- Fitur utama: statistik total karyawan, aktif, nonaktif, dan total gaji aktif; pencarian nama, email, telepon, atau cabang; filter status; sorting terbaru, terlama, nama A-Z, gaji tertinggi, dan gaji terendah; filter cabang melalui query param; kartu karyawan menampilkan cabang, gaji, tanggal masuk, dan status; CTA tambah karyawan dengan `preferredBranchId`; aksi detail dan ubah.

### `/kelola-karyawan/create`
- **Snippet Kode UI:**
  ```tsx
  return (
      <EmployeeFormClient
        mode="create"
        preferredBranchId={resolvedSearchParams?.cabangId}
      />
    );
  ```
- Nama screen: Tambah Karyawan.
- Tujuan: membuat data karyawan baru.
- Fitur utama: form cabang, nama, email, telepon, alamat, gaji, tanggal masuk, dan status; opsi cabang dibangun dari profil kepala cabang serta data karyawan yang ada; dukungan `preferredBranchId` dari query string; validasi field wajib; submit lalu redirect ke daftar karyawan.

### `/kelola-karyawan/[id]/detail`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/kelola-karyawan"
              className="inline-flex items-center gap-2 text-text-secondary hover:text-foreground mb-4 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Karyawan</span>
            </Link>
            <h1 className="text-3xl font-bold text-foreground">
              Detail Karyawan
            </h1>
            <p className="text-text-secondary mt-1">
              Informasi lengkap data karyawan
            </p>
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Personal Info Card */}
              <div className="bg-background border border-card-border rounded-3xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <User className="w-5 h-5 text-primary" />
                  <h2 className="text-xl font-semibold text-foreground">
                    Informasi Pribadi
                  </h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-text-secondary">Nama Lengkap</p>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Detail Karyawan.
- Tujuan: melihat profil lengkap seorang karyawan.
- Fitur utama: tampilan identitas, kontak, cabang, tanggal masuk, status, dan gaji; tombol kembali; akses ke halaman update; loading dan error state.

### `/kelola-karyawan/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return <EmployeeFormClient mode="update" employeeId={id} />;
  }
  
  ```
- Nama screen: Ubah Karyawan.
- Tujuan: memperbarui data karyawan yang sudah ada.
- Fitur utama: memuat data karyawan existing; mengubah cabang, identitas, kontak, alamat, gaji, tanggal masuk, dan status; validasi form; simpan perubahan lalu redirect ke daftar karyawan.

### `/kelola-karyawan/presensi`
- **Snippet Kode UI:**
  ```tsx
  return <PresensiClient />;
  }
  
  ```
- Nama screen: Presensi Karyawan.
- Tujuan: mencatat dan memantau absensi harian karyawan.
- Fitur utama: pilih tanggal presensi; load data karyawan dan record absensi pada tanggal tersebut; filter status `Semua`, `Belum Absen`, `Hadir`, `Telat`, `Izin`, `Sakit`, `Alpha`, dan `Libur`; pagination dengan ukuran 6, 9, atau 12 item per halaman; kartu karyawan dengan dropdown status; simpan absensi massal; hapus record absensi individual; ringkasan jumlah per status; ekspor PDF rekap presensi.

## 7. Profil Pengguna

### `/profil-kepala-cabang`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6 flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Profil Kepala Cabang
              </h1>
              <p className="text-text-secondary mt-1">
                Informasi akun dan cabang yang Anda kelola
              </p>
            </div>
            <LogoutButton />
          </div>
  
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Personal Information Card */}
            <div className="bg-background rounded-4xl p-6 border border-card-border">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    Informasi Pribadi
                  </h2>
                  <p className="text-sm text-text-secondary">
                    Data kepala cabang
                  </p>
                </div>
              </div>
  
              <div className="space-y-4">
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Profil Kepala Cabang.
- Tujuan: menampilkan profil akun kepala cabang yang sedang login.
- Fitur utama: kartu informasi pribadi; data email, status akun, kontak, alamat, dan cabang yang dikelola; tombol logout; redirect ke login jika session tidak valid; state error khusus untuk akses ditolak, profil tidak ditemukan, request tidak didukung, atau error server.

## 8. Manajemen Website

### `/sistem-manajemen-website`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Sistem Manajemen Website
              </h1>
              <p className="text-text-secondary mt-1">
                Kelola konten landing page website Anda
              </p>
            </div>
            <Link
              href={`/sistem-manajemen-website/${landingPage._id}/update`}
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-full hover:bg-yellow-600 transition-colors"
            >
              <Edit className="w-5 h-5" />
              Edit Website
            </Link>
          </div>
  
          {/* Preview Sections */}
          <div className="space-y-6">
            {/* Navbar Section */}
            <section className="bg-background p-6 rounded-3xl border border-card-border">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Menu className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-foreground">Navbar</h2>
              </div>
              <div className="space-y-3">
                <div>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Sistem Manajemen Website.
- Tujuan: meninjau landing page perusahaan yang tersimpan.
- Fitur utama: state `loaded`, `empty`, dan `error`; preview section `Navbar`, `Hero`, `About`, `Products`, dan `Footer`; tampilan logo, menu navigasi, CTA hero, gambar background, gambar about, daftar produk, harga produk, social links, dan copyright; tombol edit website; tombol buat landing page pertama saat data belum ada.

### `/sistem-manajemen-website/[id]/update`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-foreground">
              {mode === "create" ? "Buat Landing Page" : "Edit Landing Page"}
            </h1>
            <p className="text-text-secondary mt-1">
              {mode === "create"
                ? "Isi konten website Anda untuk membuat landing page pertama"
                : "Perbarui konten website Anda"}
            </p>
          </div>
  
          {/* Message */}
          {message && (
            <div
              className={`mb-6 p-4 rounded-2xl ${
                message.type === "success"
                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                  : message.type === "info"
                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                    : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
              }`}
            >
              {message.text}
            </div>
          )}
  
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Navbar Section */}
            <section className="bg-background p-6 rounded-3xl border border-card-border">
              <h2 className="text-xl font-bold text-foreground mb-4">Navbar</h2>
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Edit atau Buat Landing Page.
- Tujuan: membuat landing page pertama atau memperbarui landing page yang sudah ada.
- Fitur utama: mode otomatis `create` atau `update`; route `new/update` untuk create pertama; editor section `Navbar`, `Hero`, `About`, `Products`, dan `Footer`; add atau remove menu navbar; add atau remove item produk; add atau remove social link footer; input logo, text, gambar, CTA label, CTA link, deskripsi, harga produk, dan copyright; feedback sukses, info, atau error; redirect ke preview setelah simpan.

## 9. AI Assistant

### `/tanya-ai`
- **Snippet Kode UI:**
  ```tsx
  return (
      <div className="flex">
        <main className="flex-1 lg:ml-8 p-4 lg:p-8 flex flex-col h-screen">
          {/* Back Button */}
          <button
            type="button"
            onClick={() => window.history.back()}
            className="mb-4 inline-flex items-center gap-2 text-text-secondary hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Kembali</span>
          </button>
  
          {/* Header */}
          <div className="mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                  <Sparkles className="w-8 h-8 text-primary" />
                  Tanya AI MekarJS
                </h1>
                <p className="text-text-secondary mt-1">
                  Ajukan pertanyaan kepada AI Assistant
                </p>
              </div>
  
              {/* AI Provider Toggle */}
              <div className="flex gap-2 bg-background p-1 rounded-full border border-card-border">
                <button
                  type="button"
                  onClick={() => {
                    setProvider("groq");
                    setError(null);
                  }}
                  className={`px-4 py-2 rounded-full transition-all font-medium ${
        {/* ... bagian UI lainnya ... */}
      );
  ```
- Nama screen: Tanya AI.
- Tujuan: membantu pengguna bertanya ke AI dari dalam aplikasi.
- Fitur utama: chat interface dengan bubble user dan assistant; toggle provider `Groq` dan `Gemini`; default provider `Groq`; formatting jawaban ala markdown untuk heading, bullet list, bold, dan highlight; riwayat percakapan selama sesi; input pertanyaan dengan placeholder; error handling per status HTTP; tombol retry untuk error yang bisa dicoba ulang; saran pindah provider saat kuota atau respons provider bermasalah; label provider pada pesan AI.

## Penutup

- Semua route di atas berasal dari file `app/**/page.tsx` yang ada saat dokumen ini dibuat.
- Dokumen ini tidak memasukkan endpoint API di `app/api/**` karena endpoint tersebut bukan screen.