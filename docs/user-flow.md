# Fokus aplikasi saat ini

Admin dinonaktifkan melalui src/lib/features.ts (ADMIN_ENABLED=false). Implementasi admin disimpan untuk pengembangan selanjutnya. Semua halaman /admin dan API /api/admin tertutup, termasuk untuk akun lama dengan role ADMIN/SUPER_ADMIN. Role database tidak dihapus; seluruh akun memakai alur penonton.

- Tanpa login: lihat katalog TMDB, tanggal rilis, sinopsis, pemeran, trailer, bioskop, jadwal, harga, dan denah informasi yang tersedia. Untuk memilih kursi serta booking, pengguna diarahkan masuk dengan Google.
- Setelah login: kelola profil, pesan 1–6 kursi, dan buka/cetak tiket milik akun. Nama/email selalu diambil server dari akun. Tiket akun lain tidak dapat dibuka.
- Setelah login tanpa tujuan khusus: /account menuju /profile. Tujuan login lama ke /admin dikembalikan ke alur akun.

Jadwal otomatis dibuat pada pembukaan detail film, untuk tujuh hari mulai hari ini di Asia/Jakarta. Tiga slot per studio: 10.00, 15.00, 20.00 WIB. Film dirotasi antara studio dan bioskop Grand Indonesia, Senayan City, serta Kelapa Gading. Waktu yang sudah lewat atau kurang dari 15 menit dari sekarang tidak dibuat. Jadwal disimpan secara idempoten; membuka ulang detail tidak menggandakan jadwal.

Harga per tiket: Senin–Jumat Rp50.000, Sabtu–Minggu Rp65.000. Film harus aktif di katalog TMDB, sudah rilis, dan memiliki durasi 1–270 menit. Durasi diambil otomatis dari TMDB sebelum penjadwalan. Data yang belum lengkap tidak ditebak. Perhitungan benturan memakai durasi film plus jeda 30 menit. Jadwal/pemesanan yang sudah ada dipertahankan. Jadwal film buatan lama yang belum dipesan dan masih di masa depan dibersihkan.

Sinkronisasi menggunakan lease database dan kunci transaksi PostgreSQL. Hari baru atau perubahan daftar film/studio memicu pembentukan jadwal berikutnya. Jika TMDB gagal, data katalog dan jadwal yang sudah ada tetap tersedia.

Aktivasi kembali admin merupakan perubahan fitur berikutnya, bukan pengubahan role akun dari antarmuka pengguna.


## Pencarian, watchlist, dan tiket
Katalog mendukung pencarian judul utama/asli, status, genre, tahun rilis, serta pengurutan tanggal/judul. Watchlist tersimpan di database per akun dan dapat diakses dari menu akun. Tiket memiliki halaman detail berdasarkan kode, hanya dapat dibuka pemilik, dan dipisahkan menjadi mendatang, selesai, dibatalkan. Pembatalan sebelum jadwal dimulai melepaskan kursi dan mempertahankan snapshot kursi serta total sebagai riwayat; tidak ada QR maupun transaksi pembayaran.

Pilihan kursi disimpan server selama 5 menit. Mengubah pilihan tidak memperpanjang waktu. Semua mutasi kursi dan booking mengunci baris jadwal dalam transaksi yang sama, sehingga dua akun tidak dapat menahan atau memesan kursi yang sama. Konfirmasi mensyaratkan hold aktif milik pengguna. Hold dilepas saat berganti jadwal/meninggalkan halaman; jika tab ditutup atau koneksi terputus, masa kedaluwarsa tetap berlaku. Ketersediaan diperbarui setiap 5 detik; server selalu memeriksa ulang saat memilih dan mengonfirmasi. Hold kedaluwarsa diabaikan dalam pembacaan dan dibersihkan pada mutasi jadwal berikutnya.
