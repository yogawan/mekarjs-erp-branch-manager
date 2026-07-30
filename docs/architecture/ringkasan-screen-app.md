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
- Nama screen: Login.
- Tujuan: pintu masuk pengguna ke aplikasi ERP.
- Fitur utama: form email dan password; toggle lihat atau sembunyikan password; submit login melalui server action; indikator proses saat submit; pesan error login; toggle tema; animasi transisi pada landing screen.
- Catatan: blok overview profit cabang dan kurs mata uang ada di kode, tetapi saat ini tidak aktif karena dikomentari.

## 2. Keuangan dan Akuntansi

### `/dashboard-keuangan`
- Nama screen: Dashboard Keuangan.
- Tujuan: memantau performa keuangan cabang dalam satu dashboard analitik.
- Fitur utama: kartu KPI keuangan; tab detail `Ringkasan`, `Arus Kas`, `Pembayaran`, `Pemasukan`, dan `Pengeluaran`; filter rentang waktu `7 hari`, `30 hari`, `90 hari`, `1 tahun`; grouping `harian`, `mingguan`, `bulanan`; toggle tampil atau sembunyikan nominal; refresh data manual; chart analytics; ringkasan status pembayaran; loading dan empty state untuk blok data.

## 3. Pengadaan Material

### `/kelola-pemasok-material`
- Nama screen: Kelola Pemasok Material.
- Tujuan: melihat dan memfilter master data pemasok material.
- Fitur utama: statistik pemasok aktif dan nonaktif; pencarian nama perusahaan, email, kontak, atau material; filter status aktif atau nonaktif; sorting terbaru, terlama, nama A-Z, nama Z-A, dan material terbanyak; kartu supplier berisi status, kontak, email, dan daftar material; aksi detail dan ubah.

### `/kelola-pemasok-material/create`
- Nama screen: Tambah Pemasok Material.
- Tujuan: membuat data pemasok baru.
- Fitur utama: form nama perusahaan, email, telepon, alamat perusahaan, daftar material yang disuplai, dan status aktif; picker material dengan add atau remove; validasi minimal nama perusahaan; feedback sukses atau gagal lalu redirect ke daftar pemasok.

### `/kelola-pemasok-material/[id]/detail`
- Nama screen: Detail Pemasok Material.
- Tujuan: melihat profil lengkap satu pemasok.
- Fitur utama: tampilan nama perusahaan, status aktif, kontak, email, alamat, dan material yang disuplai; ringkasan jumlah material yang dipasok; tombol kembali; akses ke halaman update.

### `/kelola-pemasok-material/[id]/update`
- Nama screen: Ubah Pemasok Material.
- Tujuan: memperbarui data pemasok yang sudah ada.
- Fitur utama: memuat data supplier existing; mengubah nama perusahaan, email, telepon, alamat, daftar material, dan status aktif; validasi field utama; feedback sukses atau gagal lalu redirect kembali ke list.

### `/catat-pembelian`
- Nama screen: Catat Pembelian Material.
- Tujuan: memantau transaksi pembelian material dari pemasok.
- Fitur utama: statistik jumlah transaksi, total nilai pembelian, dan material unik; pencarian nama material atau supplier; sorting terbaru, terlama, harga tertinggi, dan harga terendah; kartu transaksi berisi material, supplier, jumlah, harga per unit, total harga, dan tanggal; aksi detail dan ubah; empty state dengan CTA tambah pembelian.

### `/catat-pembelian/create`
- Nama screen: Tambah Pembelian Material.
- Tujuan: mencatat transaksi pembelian material baru.
- Fitur utama: pemilih supplier beserta preview email, kontak, dan alamat; input nama material, unit, harga per unit, dan jumlah; kalkulasi total harga otomatis; validasi field wajib; submit lalu redirect ke daftar pembelian.

### `/catat-pembelian/[id]/detail`
- Nama screen: Detail Pembelian Material.
- Tujuan: melihat rincian lengkap satu transaksi pembelian.
- Fitur utama: blok informasi material; blok informasi supplier; ringkasan harga, jumlah, dan tanggal transaksi; state loading dan error; tombol kembali; aksi hapus transaksi dengan konfirmasi browser.

### `/catat-pembelian/[id]/update`
- Nama screen: Ubah Pembelian Material.
- Tujuan: memperbarui transaksi pembelian yang sudah tersimpan.
- Fitur utama: memuat data transaksi existing; mengubah supplier, nama material, unit, harga per unit, dan jumlah; kalkulasi total harga; validasi input; simpan perubahan lalu redirect ke daftar pembelian.

### `/catat-permintaan-material`
- Nama screen: Catat Permintaan Material.
- Tujuan: memonitor forecast kebutuhan material dan kebutuhan restock.
- Fitur utama: statistik total forecast, total stok saat ini, total permintaan diprediksi, dan rerata demand; pencarian nama produk, SKU, atau gudang; filter periode `harian`, `mingguan`, `bulanan`; sorting terbaru, terlama, permintaan tertinggi, permintaan terendah, dan prioritas restock; badge periode; indikator selisih stok versus permintaan; aksi detail dan ubah.

### `/catat-permintaan-material/create`
- Nama screen: Tambah Forecast Permintaan Material.
- Tujuan: membuat data prediksi kebutuhan material.
- Fitur utama: pilih produk dan gudang; input stok saat ini, permintaan diprediksi, periode, dan tanggal prediksi; validasi angka dan field wajib; submit forecast baru lalu redirect ke daftar forecast.

### `/catat-permintaan-material/[id]/detail`
- Nama screen: Detail Forecast Permintaan Material.
- Tujuan: melihat rincian lengkap satu data forecast.
- Fitur utama: tampilan produk dan gudang terkait; nilai stok saat ini, permintaan diprediksi, periode, dan tanggal prediksi; indikator apakah stok masih aman atau perlu restock; informasi selisih stok terhadap permintaan; tombol kembali dan akses ke halaman update.

### `/catat-permintaan-material/[id]/update`
- Nama screen: Ubah Forecast Permintaan Material.
- Tujuan: memperbarui data prediksi kebutuhan material.
- Fitur utama: memuat forecast yang dipilih; mengubah produk, gudang, stok saat ini, permintaan diprediksi, periode, dan tanggal prediksi; validasi field wajib; simpan perubahan lalu kembali ke daftar forecast.

## 4. Penjualan dan Pemesanan

### `/kelola-pembeli-material`
- Nama screen: Kelola Pembeli Material.
- Tujuan: memantau daftar pembeli atau customer yang terdaftar.
- Fitur utama: statistik pembeli aktif dan nonaktif; pencarian nama atau email pembeli; filter semua status, aktif, atau nonaktif; sorting terbaru dan terlama; kartu customer berisi nama, email, alamat, dan status; reset filter; aksi detail dan ubah status akun.

### `/kelola-pembeli-material/create`
- Nama screen: Tambah Pembeli Material.
- Tujuan: membuat akun pembeli baru.
- Fitur utama: form nama, email, password, dan alamat; validasi format email; validasi password minimal 8 karakter; submit pembuatan akun customer; feedback error atau sukses lalu redirect ke daftar pembeli.

### `/kelola-pembeli-material/[id]/detail`
- Nama screen: Detail Pembeli Material.
- Tujuan: melihat profil ringkas pembeli.
- Fitur utama: tampilan nama, email, alamat, dan status akun; ringkasan status aktif atau tidak aktif; tombol kembali; akses ke halaman update status akun.

### `/kelola-pembeli-material/[id]/update`
- Nama screen: Ubah Status Pembeli Material.
- Tujuan: mengaktifkan atau menonaktifkan akun pembeli.
- Fitur utama: memuat data pembeli existing secara read-only untuk nama, email, dan alamat; toggle status akun aktif atau tidak aktif; simpan perubahan status; feedback sukses atau gagal; redirect kembali ke daftar pembeli.

### `/catat-penjualan`
- Nama screen: Catat Penjualan Material.
- Tujuan: memantau transaksi penjualan material ke pembeli.
- Fitur utama: statistik jumlah transaksi, total pendapatan, dan produk unik; pencarian nama produk, SKU, atau pelanggan; sorting terbaru, terlama, harga tertinggi, dan harga terendah; kartu transaksi berisi produk, pelanggan, jumlah, harga satuan, total harga, dan tanggal; aksi detail dan ubah; empty state dengan CTA tambah penjualan.

### `/catat-penjualan/create`
- Nama screen: Tambah Penjualan Material.
- Tujuan: mencatat transaksi penjualan baru.
- Fitur utama: pemilih pelanggan dengan preview email dan alamat; pemilih produk dengan preview SKU, harga jual, dan satuan; input jumlah; kalkulasi total otomatis; validasi customer, produk, dan jumlah; submit lalu redirect ke daftar penjualan.

### `/catat-penjualan/[id]/detail`
- Nama screen: Detail Penjualan Material.
- Tujuan: melihat rincian lengkap satu transaksi penjualan.
- Fitur utama: blok data pelanggan dan produk; detail jumlah, harga satuan, total harga, dan tanggal; ekspor invoice PDF dengan `jsPDF` dan `autoTable`; tombol kembali; aksi hapus transaksi dengan konfirmasi; loading dan error state.

### `/catat-penjualan/[id]/update`
- Nama screen: Ubah Penjualan Material.
- Tujuan: memperbarui data transaksi penjualan.
- Fitur utama: memuat transaksi existing; mengubah customer, produk, dan jumlah; menghitung ulang total transaksi; validasi input; simpan perubahan lalu redirect ke daftar penjualan.

### `/kelola-status-orderan-pembeli-material`
- Nama screen: Kelola Status Orderan.
- Tujuan: memonitor status pengiriman dan pembayaran order pembeli.
- Fitur utama: load data order dari API dengan pagination; pencarian cepat berbasis parameter pelanggan yang dikirim ke API; filter status order dan status pembayaran; pilihan limit 10, 20, atau 50 item per halaman; badge status order dan payment; kartu order dengan nominal, customer, produk, detail, dan aksi ubah status pengiriman; reset filter dan handling error.

### `/kelola-status-orderan-pembeli-material/[id]/detail`
- Nama screen: Detail Status Orderan.
- Tujuan: melihat informasi lengkap satu order.
- Fitur utama: tampilan status order dan status pembayaran; badge status; data customer, produk, nominal, dan metadata waktu update; tombol kembali; shortcut ke halaman update status.

### `/kelola-status-orderan-pembeli-material/[id]/update`
- Nama screen: Update Status Orderan.
- Tujuan: memperbarui status pengiriman order.
- Fitur utama: memuat order yang dipilih; dropdown status pengiriman dari `diproses` sampai `selesai`; preview label dan deskripsi status terpilih; submit perubahan status; feedback sukses atau gagal; redirect ke daftar order.

## 5. Persediaan dan Gudang

### `/kelola-material`
- Nama screen: Kelola Material.
- Tujuan: memantau master data material atau produk per cabang.
- Fitur utama: statistik total material, material aktif, dan material nonaktif; pencarian nama, SKU, deskripsi, atau cabang; filter status aktif atau nonaktif; sorting terbaru, terlama, nama A-Z, harga tertinggi, dan harga terendah; filter cabang melalui query param; kartu material berisi nama, status, SKU, cabang, deskripsi, satuan, dan harga jual; aksi detail dan ubah.

### `/kelola-material/create`
- Nama screen: Tambah Material.
- Tujuan: membuat master data material baru.
- Fitur utama: form nama material, kode SKU, deskripsi, satuan, harga jual, dan toggle status aktif; `cabangId` diambil dari profil kepala cabang yang login; validasi field wajib dan harga; submit pembuatan material lalu redirect ke daftar material.

### `/kelola-material/[id]/detail`
- Nama screen: Detail Material.
- Tujuan: melihat profil lengkap satu material.
- Fitur utama: tampilan nama, SKU, deskripsi, satuan, harga jual, status aktif, dan cabang pemilik; tombol kembali; akses ke halaman update.

### `/kelola-material/[id]/update`
- Nama screen: Ubah Material.
- Tujuan: memperbarui master data material.
- Fitur utama: memuat data material existing; mengubah nama, SKU, deskripsi, satuan, harga jual, status aktif, dan relasi cabang sesuai data; validasi input; simpan perubahan lalu kembali ke daftar material.

### `/kelola-warehouse`
- Nama screen: Kelola Warehouse.
- Tujuan: memantau daftar gudang yang tersedia.
- Fitur utama: statistik total warehouse dan variasi alamat; pencarian nama, kode, atau alamat warehouse; sorting terbaru, terlama, nama A-Z, dan nama Z-A; kartu gudang menampilkan nama, kode, alamat, dan deskripsi singkat; aksi detail dan ubah.

### `/kelola-warehouse/create`
- Nama screen: Tambah Warehouse.
- Tujuan: membuat data gudang baru.
- Fitur utama: form nama warehouse, kode warehouse, alamat, dan deskripsi; validasi field wajib; submit data warehouse baru lalu redirect ke daftar gudang.

### `/kelola-warehouse/[id]/detail`
- Nama screen: Detail Warehouse.
- Tujuan: melihat informasi lengkap satu gudang.
- Fitur utama: tampilan nama, kode, alamat, dan deskripsi gudang; state loading atau error; tombol kembali; akses ke halaman update.

### `/kelola-warehouse/[id]/update`
- Nama screen: Ubah Warehouse.
- Tujuan: memperbarui informasi gudang yang sudah ada.
- Fitur utama: memuat data gudang existing; mengubah nama, kode, alamat, dan deskripsi; validasi field wajib; simpan perubahan lalu redirect ke daftar warehouse.

### `/kelola-inventory`
- Nama screen: Kelola Inventory.
- Tujuan: memantau stok material per produk dan gudang.
- Fitur utama: statistik total stok, item stok rendah, dan jumlah gudang unik; pencarian nama produk, SKU, atau gudang; filter status stok `Stok Aman`, `Stok Menipis`, dan `Perlu Restock`; sorting terbaru, terlama, stok tertinggi, stok terendah, dan prioritas item paling perlu restock; indikator warna berdasarkan rasio `jumlah` terhadap `stokMinimum`; kartu inventory berisi produk, gudang, jumlah stok, dan stok minimum; aksi detail dan ubah.

### `/kelola-inventory/create`
- Nama screen: Tambah Inventory.
- Tujuan: membuat record stok baru untuk kombinasi produk dan gudang.
- Fitur utama: pilih produk dan gudang; input jumlah stok dan stok minimum; validasi kombinasi produk-gudang agar unik; preview warehouse yang sudah terpakai untuk produk terpilih; submit record inventory baru lalu redirect ke daftar inventory.

### `/kelola-inventory/[id]/detail`
- Nama screen: Detail Inventory.
- Tujuan: melihat rincian stok untuk satu kombinasi produk dan gudang.
- Fitur utama: tampilan produk, SKU, gudang, jumlah stok, stok minimum, dan status stok; tombol kembali; akses ke halaman update; state loading dan error.

### `/kelola-inventory/[id]/update`
- Nama screen: Ubah Inventory.
- Tujuan: memperbarui stok inventory yang sudah ada.
- Fitur utama: memuat data inventory existing; mengubah produk, gudang, jumlah stok, dan stok minimum; validasi kombinasi baru agar tidak bentrok dengan inventory lain; simpan perubahan lalu redirect ke daftar inventory.

### `/lacak-perpindahan-inventory`
- Nama screen: Lacak Perpindahan Inventory.
- Tujuan: memantau mutasi stok masuk, keluar, dan transfer antargudang.
- Fitur utama: statistik total perpindahan, total kuantitas, jumlah produk berbeda, dan jumlah gudang terlibat; pencarian produk, SKU, atau nama gudang; filter tipe `MASUK`, `KELUAR`, `TRANSFER`; sorting terbaru, terlama, kuantitas terbesar, dan kuantitas terkecil; kartu movement menampilkan tipe, gudang asal atau tujuan, jumlah, tanggal, dan catatan bila ada; aksi detail dan ubah.

### `/lacak-perpindahan-inventory/create`
- Nama screen: Tambah Perpindahan Inventory.
- Tujuan: mencatat mutasi stok baru.
- Fitur utama: pilih produk; pilih tipe perpindahan `MASUK`, `KELUAR`, atau `TRANSFER`; input gudang tunggal untuk `MASUK` dan `KELUAR`; input gudang asal dan tujuan untuk `TRANSFER`; validasi agar gudang asal dan tujuan tidak sama; input jumlah dan catatan opsional; submit lalu redirect ke daftar perpindahan.

### `/lacak-perpindahan-inventory/[id]/detail`
- Nama screen: Detail Perpindahan Inventory.
- Tujuan: melihat rincian lengkap satu mutasi stok.
- Fitur utama: tampilan produk, tipe perpindahan, gudang terkait, jumlah, catatan, dan tanggal; tombol kembali; akses ke halaman update; loading atau error state.

### `/lacak-perpindahan-inventory/[id]/update`
- Nama screen: Ubah Perpindahan Inventory.
- Tujuan: memperbarui catatan mutasi stok yang sudah ada.
- Fitur utama: memuat data mutasi existing; mengubah tipe perpindahan, gudang terkait, jumlah, dan catatan; validasi khusus `TRANSFER` versus `MASUK` atau `KELUAR`; deskripsi kontekstual sesuai tipe; simpan perubahan lalu kembali ke daftar perpindahan.

## 6. Sumber Daya Manusia

### `/kelola-karyawan`
- Nama screen: Kelola Karyawan.
- Tujuan: memantau data karyawan per cabang.
- Fitur utama: statistik total karyawan, aktif, nonaktif, dan total gaji aktif; pencarian nama, email, telepon, atau cabang; filter status; sorting terbaru, terlama, nama A-Z, gaji tertinggi, dan gaji terendah; filter cabang melalui query param; kartu karyawan menampilkan cabang, gaji, tanggal masuk, dan status; CTA tambah karyawan dengan `preferredBranchId`; aksi detail dan ubah.

### `/kelola-karyawan/create`
- Nama screen: Tambah Karyawan.
- Tujuan: membuat data karyawan baru.
- Fitur utama: form cabang, nama, email, telepon, alamat, gaji, tanggal masuk, dan status; opsi cabang dibangun dari profil kepala cabang serta data karyawan yang ada; dukungan `preferredBranchId` dari query string; validasi field wajib; submit lalu redirect ke daftar karyawan.

### `/kelola-karyawan/[id]/detail`
- Nama screen: Detail Karyawan.
- Tujuan: melihat profil lengkap seorang karyawan.
- Fitur utama: tampilan identitas, kontak, cabang, tanggal masuk, status, dan gaji; tombol kembali; akses ke halaman update; loading dan error state.

### `/kelola-karyawan/[id]/update`
- Nama screen: Ubah Karyawan.
- Tujuan: memperbarui data karyawan yang sudah ada.
- Fitur utama: memuat data karyawan existing; mengubah cabang, identitas, kontak, alamat, gaji, tanggal masuk, dan status; validasi form; simpan perubahan lalu redirect ke daftar karyawan.

### `/kelola-karyawan/presensi`
- Nama screen: Presensi Karyawan.
- Tujuan: mencatat dan memantau absensi harian karyawan.
- Fitur utama: pilih tanggal presensi; load data karyawan dan record absensi pada tanggal tersebut; filter status `Semua`, `Belum Absen`, `Hadir`, `Telat`, `Izin`, `Sakit`, `Alpha`, dan `Libur`; pagination dengan ukuran 6, 9, atau 12 item per halaman; kartu karyawan dengan dropdown status; simpan absensi massal; hapus record absensi individual; ringkasan jumlah per status; ekspor PDF rekap presensi.

## 7. Profil Pengguna

### `/profil-kepala-cabang`
- Nama screen: Profil Kepala Cabang.
- Tujuan: menampilkan profil akun kepala cabang yang sedang login.
- Fitur utama: kartu informasi pribadi; data email, status akun, kontak, alamat, dan cabang yang dikelola; tombol logout; redirect ke login jika session tidak valid; state error khusus untuk akses ditolak, profil tidak ditemukan, request tidak didukung, atau error server.

## 8. Manajemen Website

### `/sistem-manajemen-website`
- Nama screen: Sistem Manajemen Website.
- Tujuan: meninjau landing page perusahaan yang tersimpan.
- Fitur utama: state `loaded`, `empty`, dan `error`; preview section `Navbar`, `Hero`, `About`, `Products`, dan `Footer`; tampilan logo, menu navigasi, CTA hero, gambar background, gambar about, daftar produk, harga produk, social links, dan copyright; tombol edit website; tombol buat landing page pertama saat data belum ada.

### `/sistem-manajemen-website/[id]/update`
- Nama screen: Edit atau Buat Landing Page.
- Tujuan: membuat landing page pertama atau memperbarui landing page yang sudah ada.
- Fitur utama: mode otomatis `create` atau `update`; route `new/update` untuk create pertama; editor section `Navbar`, `Hero`, `About`, `Products`, dan `Footer`; add atau remove menu navbar; add atau remove item produk; add atau remove social link footer; input logo, text, gambar, CTA label, CTA link, deskripsi, harga produk, dan copyright; feedback sukses, info, atau error; redirect ke preview setelah simpan.

## 9. AI Assistant

### `/tanya-ai`
- Nama screen: Tanya AI.
- Tujuan: membantu pengguna bertanya ke AI dari dalam aplikasi.
- Fitur utama: chat interface dengan bubble user dan assistant; toggle provider `Groq` dan `Gemini`; default provider `Groq`; formatting jawaban ala markdown untuk heading, bullet list, bold, dan highlight; riwayat percakapan selama sesi; input pertanyaan dengan placeholder; error handling per status HTTP; tombol retry untuk error yang bisa dicoba ulang; saran pindah provider saat kuota atau respons provider bermasalah; label provider pada pesan AI.

## Penutup

- Semua route di atas berasal dari file `app/**/page.tsx` yang ada saat dokumen ini dibuat.
- Dokumen ini tidak memasukkan endpoint API di `app/api/**` karena endpoint tersebut bukan screen.