# Katalog otomatis TMDB dan operasional Gravity

**Status saat ini:** fitur admin dinonaktifkan dan disimpan untuk pengembangan selanjutnya. Pengunjung bebas melihat film; booking wajib login Google. Jadwal tujuh hari dibuat otomatis dengan harga Rp50.000 pada hari kerja / Rp65.000 akhir pekan. Lihat [alur pengguna](user-flow.md). Referensi pengelolaan admin di bawah merupakan rencana pengembangan.

Isi TMDB_READ_ACCESS_TOKEN di .env (tanpa kata Bearer), lalu restart npm run dev. TMDB_API_KEY merupakan alternatif jika token kosong. Kredensial hanya digunakan di server.

Katalog mengambil seluruh halaman daftar movie/now_playing dan movie/upcoming untuk region ID, menggabungkan hasil menurut ID TMDB, serta menyaring konten dewasa. Ini adalah dua daftar regional TMDB, bukan seluruh arsip film sepanjang masa. Sinkronisasi otomatis berjalan ketika katalog dibuka, paling sering satu jam sekali. Database menyimpan katalog terakhir sehingga tetap dapat dibuka saat TMDB gagal. Lease database mencegah sinkronisasi bersamaan; kegagalan dicoba lagi setelah satu menit.

Film buatan lama tidak tampil dalam katalog publik. Record lama, jadwal, dan tiket tetap disimpan untuk menjaga relasi dan riwayat. Film yang keluar dari kedua daftar dinonaktifkan dari katalog, bukan dihapus. Seed hanya menyiapkan bioskop Jakarta dan studio; tidak membuat film atau jadwal buatan.

Status dihitung pada setiap pembacaan berdasarkan tanggal WIB (Asia/Jakarta):
- Tanggal rilis lebih kecil atau sama dengan hari ini: Sedang tayang.
- Tanggal rilis setelah hari ini: Segera tayang.
- Tanggal rilis belum tersedia: Segera tayang sampai TMDB menyediakan tanggal.

Tanggal yang digunakan adalah release_date pada data film TMDB; kategori ini tidak menyatakan ketersediaan kursi di Gravity. Film dapat memiliki status sedang tayang tetapi belum memiliki jadwal lokal.

Daftar menyimpan judul, sinopsis, genre, tanggal rilis, poster, dan backdrop. Detail lengkap (durasi, sutradara, klasifikasi Indonesia jika tersedia, hingga 60 pemeran, 30 gambar, trailer) diambil otomatis saat detail film dibuka atau saat admin pertama kali menjadwalkannya. Detail disegarkan maksimal sekali sehari, permintaan upstream dicache satu jam. Sinopsis dan trailer memakai fallback Inggris jika Bahasa Indonesia tidak tersedia. Data tidak tersedia ditandai, bukan ditebak. Trailer dapat diputar inline setelah diklik atau dibuka melalui tautan YouTube.

Admin tidak menambah atau mengimpor film. Rute impor lama mengembalikan HTTP 410; halaman lama diarahkan ke daftar film.

Menu Jadwal tayang:
- Pilih film TMDB, bioskop Jakarta, studio, tanggal/jam WIB, dan harga.
- Film tidak dapat dijadwalkan sebelum tanggal rilisnya.
- Benturan studio diperiksa memakai durasi film ditambah jeda 30 menit.
- Jadwal yang memiliki pemesanan dikunci. Jadwal lama yang belum dipesan dapat dialihkan ke film TMDB.
- Harga Rp1.000–Rp1.000.000. Waktu harus setelah sekarang.

Menu Bioskop & studio:
- Tambah/ubah nama dan alamat bioskop Jakarta; tambah/ubah studio.
- Studio yang sudah memiliki jadwal tidak dapat dipindah atau diubah denahnya. Nama masih dapat diubah.
- Denah: 1–26 baris dan 1–30 kursi per baris.

POST /api/admin/showtimes dan POST /api/admin/venues memerlukan sesi ADMIN/SUPER_ADMIN dan Origin aplikasi. Penyimpanan jadwal serta pemesanan memakai transaksi dan kunci baris untuk mencegah perubahan pada jadwal yang sedang dipesan. Tidak ada perubahan role melalui formulir ini.

Jalankan migrasi dengan npm run db:deploy lalu npm run db:generate. Pengujian: npm run test:tmdb dan npm run test:e2e. Pengujian browser menggunakan fixture film dan sesi database sementara, tanpa endpoint bypass autentikasi.

Atribusi dan logo TMDB tersedia di halaman Tentang. Dokumentasi resmi:
- https://developer.themoviedb.org/docs/authentication-application
- https://developer.themoviedb.org/docs/append-to-response
- https://developer.themoviedb.org/docs/image-basics
- https://developer.themoviedb.org/docs/faq

## Bahasa judul dan trailer inline
Judul menggunakan data TMDB language=en-US, dengan judul asli/lokal sebagai fallback jika terjemahan tidak tersedia. TMDB menyediakan metadata terjemahan komunitas, bukan layanan penerjemahan otomatis. Katalog tetap region ID. Sinopsis dan genre mengutamakan Indonesia; sinopsis kosong memakai fallback Inggris. Sinkronisasi judul mempertahankan slug, ID lokal, jadwal, dan pemesanan.

Trailer memakai metadata movie/videos TMDB untuk memilih trailer YouTube (resmi diprioritaskan). Pemutar inline dimuat melalui youtube-nocookie.com setelah tombol Putar trailer ditekan; thumbnail sebelumnya menggunakan backdrop film, bukan permintaan ke YouTube. Video tidak dimuat saat awal membuka halaman. Pemutar responsif dan dapat ditutup untuk menghentikan video. Tautan YouTube tetap tersedia jika video membatasi embed. Tidak dibutuhkan API key YouTube tambahan. TMDB tidak menyediakan file MP4 trailer untuk di-host langsung.

Judul asli disimpan terpisah dalam kolom originalTitle dari original_title TMDB. Detail film menampilkan judul utama Inggris dan baris Original title tepat di bawahnya. Jika data judul asli tidak tersedia, baris itu tidak ditampilkan. Migrasi bersifat penambahan kolom dan mempertahankan ID/slug serta relasi jadwal/pemesanan.
