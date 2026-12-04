# Gravity Cinema

**Status saat ini:** fitur admin dinonaktifkan dan disimpan untuk pengembangan selanjutnya. Pengunjung bebas melihat film; booking wajib login Google. Jadwal tujuh hari dibuat otomatis dengan harga Rp50.000 pada hari kerja / Rp65.000 akhir pekan. Lihat [alur pengguna](docs/user-flow.md). Referensi pengelolaan admin di bawah merupakan rencana pengembangan.

Aplikasi demo pemesanan tiket bioskop, berbahasa Indonesia, dengan Next.js App Router, TypeScript, Tailwind CSS, Prisma, dan PostgreSQL 18.

## Jalankan lokal

```powershell
cd "C:\Codes\Project Mandiri\dummy projects\gravity"
npm run db:local:start
npm run dev
```

Buka http://localhost:3000. PostgreSQL lokal berada di port **5433** dengan database `gravity_catalog`. Instance lama pada port 5432 tidak diubah.

Katalog diambil otomatis dari TMDB. Admin membuat jadwal melalui menu Jadwal tayang. Seed hanya menyiapkan bioskop Jakarta dan studio.

## Alur aplikasi

- Home: tirai merah membuka sekali per sesi, dapat dilewati, diulang, atau dinonaktifkan otomatis oleh preferensi reduced motion.
- Film: tab sedang/segera tayang, pencarian judul, filter genre.
- Detail film: sinopsis, kota bioskop, tanggal, dan jam tayang dalam WIB.
- Pemesanan: masuk dengan Google, pilih 1–6 kursi, lalu konfirmasi pemesanan. Nama dan email otomatis dari akun.
- Tiket Saya: tiket milik akun diambil dari database, tersedia lintas perangkat setelah login, dan dapat dicetak.
- Bioskop, Tentang Gravity, dan Privasi tersedia pada navigasi/footer.

Katalog film dan metadata berasal dari TMDB. Bioskop, studio, jadwal, dan harga dikelola dalam aplikasi Gravity. Google OAuth, profil pelanggan, tiket akun, dan pengelolaan operasional admin tersedia. Tidak ada integrasi pembayaran atau tiket masuk sungguhan. Tiket demo langsung menyimpan kursi tanpa mekanisme pembayaran/pending hold. Untuk layanan publik, lengkapi Google OAuth production, pembatasan permintaan, dan pengelolaan operasional.

## Database & DBeaver

Database > New Database Connection > PostgreSQL:

| Pengaturan | Nilai |
| --- | --- |
| Host | `127.0.0.1` |
| Port | `5433` |
| Database | `gravity_catalog` |
| Username | `gravity` |
| Password | Nilai `POSTGRES_PASSWORD` pada `.env` |
| SSL | Nonaktif untuk server lokal |

Setelah Test Connection, buka Schemas > public > Tables. Tabel baru: `movies`, `cinemas`, `auditoriums`, `showtimes`, `bookings`, `booked_seats`. Tabel produk DVD `products` dan enum `ProductFormat` sudah dihapus melalui migrasi. Tabel `categories` tetap tersedia sebagai data lama. `/catalog` mengarahkan ke `/films`.

```sql
SELECT m.title, c.name AS cinema, s."startsAt", s.price
FROM showtimes s
JOIN movies m ON m.id = s."movieId"
JOIN auditoriums a ON a.id = s."auditoriumId"
JOIN cinemas c ON c.id = a."cinemaId"
ORDER BY s."startsAt";
```

Harga tiket dihitung server berdasarkan jadwal; harga dari browser tidak dipercaya. Unique constraint `(showtimeId, seat)` dan nested write atomik mencegah kursi dipesan ganda. Halaman kursi hanya mengembalikan nomor kursi yang terisi, bukan nama pemesan. Tiket diambil berdasarkan userId sesi database; tiket demo bukan bukti pembayaran.

## Commands

```powershell
npm run db:local:status
npm run db:local:stop
npm run db:generate
npm run db:migrate -- --name nama_perubahan
npm run db:deploy
npm run db:seed
npm run db:studio
npm run typecheck
npm run build
npm run test:e2e
```

E2E menggunakan Microsoft Edge lokal, menjalankan production server sementara di port 3100, dan menghapus pemesanan QA yang dibuatnya. Jalankan build sebelum test. Untuk browser lain, atur `PLAYWRIGHT_CHANNEL` dan pasang browser terkait. Screenshot QA tersimpan di `.local/`.

## Alternatif Docker pada komputer baru

Jalankan hanya satu server di port 5433. Data Docker berbeda dari cluster lokal `.local/postgres`.

```powershell
Copy-Item .env.example .env
# Ganti POSTGRES_PASSWORD dan password pada DATABASE_URL dengan nilai yang sama.
npm ci
npm run db:up
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

Docker Desktop harus menjalankan Linux engine. `npm run db:down` menghentikan container tanpa menghapus volume. `.env`, data database lokal, dan hasil generate Prisma diabaikan Git.

## Visual

Palet hitam, burgundy, dan merah dengan atmosfer layar lebar. Hero AI lokal dan sumber foto dijelaskan di [docs/visual-assets.md](docs/visual-assets.md).


## Dependency audit

Audit npm pada 18 November 2026 melaporkan 14 temuan high yang berakar pada picomatch, melalui dependency ESLint (tooling development). Registry saat pemeriksaan masih menawarkan picomatch 4.0.7 sebagai versi terbaru, yang termasuk rentang terdampak. Tidak dilakukan downgrade Next.js/ESLint secara paksa atau override lintas major. Periksa ulang `npm audit` saat versi perbaikan tersedia. Build, TypeScript, dan tes browser tetap diverifikasi terpisah.

## UI & typography refresh

UI menggunakan font lokal Manrope Variable untuk antarmuka dan Oswald Variable untuk judul film. Font disertakan melalui paket @fontsource-variable, sehingga tidak memerlukan Google Fonts saat runtime. Semua ukuran layar memakai navigasi dalam alur dokumen; kartu film desktop empat kolom, tablet tiga kolom, dan ponsel dua kolom. Stylesheet utama yang terbaca tersedia di src/app/cinema.css; globals.css hanya memuat Tailwind dan stylesheet tersebut.

Pemeriksaan layout meliputi tujuh halaman pada lebar 1440, 768, 375, dan 320 px, ditambah alur pemesanan, pemuatan font, dan pengecekan tidak ada tumpang tindih header/overflow. Screenshot QA terbaru tersimpan di .local/redesign-*.png. Server development juga diperiksa terpisah melalui browser.

## Hero carousel & loading

Home menampilkan empat film sedang tayang sebagai hero carousel. Judul, visual, genre, durasi, dan tautan pemesanan berasal dari data film. Pergantian otomatis setiap 5 detik; tersedia tombol sebelumnya/berikutnya, pemilih slide, keyboard panah, dan swipe ponsel. Autoplay tetap berjalan saat hover, fokus, dan setelah swipe. Autoplay berhenti sementara saat tab browser tersembunyi atau reduced motion aktif.

Navigasi memakai status pending Link dari Next.js dan fallback loading.tsx. Indikator mengikuti proses nyata: perpindahan halaman yang masih menunggu, pemuatan denah kursi, tiket akun, dan konfirmasi pemesanan. Navigasi yang sudah siap melalui cache/prefetch dapat selesai langsung. Saat submit, kontrol jadwal/kursi/nama dinonaktifkan sampai respons diterima. Pengujian meliputi interval autoplay, swipe, reduced motion, tautan tiket sesuai slide, loading saat respons ditahan, serta pemesanan asli dan benturan kursi.


## Google OAuth, profil, dan role

Panduan lengkap: [docs/google-oauth.md](docs/google-oauth.md). Pada komputer ini AUTH_SECRET sudah dibuat; isi AUTH_GOOGLE_ID dan AUTH_GOOGLE_SECRET di .env lalu restart server. Callback lokal: http://localhost:3000/api/auth/callback/google. Tanpa kedua kredensial itu, tombol login sengaja nonaktif dan pengunjung tetap bisa menjelajah.

- Role akun baru selalu USER. ADMIN/SUPER_ADMIN ditetapkan langsung pada tabel users oleh pengelola; API profil tidak menerima perubahan role atau email.
- Session disimpan di tabel sessions. Role terkini diperiksa dari database pada setiap pengecekan sesi.
- /profile: pengelolaan nama, telepon/kota opsional, logout; email Google hanya baca.
- /tickets: hanya tiket akun yang sedang login. Pesanan demo lama tanpa userId tetap tersimpan sebagai data historis dan tidak diklaim otomatis.
- /admin: ringkasan akun/film/bioskop/pemesanan dan daftar pesanan terbaru untuk ADMIN/SUPER_ADMIN. Jadwal, harga, bioskop, dan studio dapat dikelola melalui UI. Role tetap diubah melalui database.
- API booking mewajibkan sesi, memvalidasi origin, dan menghitung nama/email/harga dari server. API profil hanya memperbarui akun pemilik sesi.
- Tes menggunakan session database biasa yang dibuat khusus QA dan dibersihkan setelah tes; tidak ada jalur login bypass pada aplikasi. Pengujian login Google eksternal tetap memerlukan kredensial Google Cloud milik pengelola.

## Navigasi menurut role

- USER: menu avatar di header membuka Profil Saya dan Tiket Saya. Kedua halaman memiliki tab navigasi akun serta tautan pencarian film.
- ADMIN/SUPER_ADMIN: header menampilkan tombol Dashboard; menu akun juga menyediakan Dashboard Admin dan Pemesanan Pelanggan. Area admin menggunakan navbar atas khusus dengan menu aktif dan menu lipat di ponsel: Dashboard, Daftar Film, Jadwal Tayang, Bioskop & Studio, Pemesanan, Pengguna. Dashboard menyediakan pintasan tugas, pemesanan terbaru, dan jadwal terdekat. Daftar film, pemesanan, dan pengguna mendukung pencarian. Admin juga dapat menambah dan mengubah jadwal serta lokasi melalui formulir.
- Login tanpa tujuan khusus masuk melalui /account, lalu diarahkan otomatis ke profil untuk USER atau dashboard untuk ADMIN/SUPER_ADMIN. Login yang berasal dari pemesanan tetap kembali ke film yang dipilih.
- Semua halaman operasional admin memeriksa role di server sebelum membaca data; menyembunyikan menu bukan satu-satunya pembatas akses. Pengubahan role tetap hanya melalui database.
- Film mengikuti katalog TMDB otomatis. Admin mengelola jadwal, harga, bioskop, dan studio. Jadwal menampilkan 120 penayangan terdekat; pemesanan dan pengguna menampilkan 100 data terbaru.


Teks antarmuka menggunakan bahasa layanan pemesanan. Lokasi bioskop: Grand Indonesia, Senayan City, dan Kelapa Gading (Jakarta). Seed memindahkan lokasi lama Paris Van Java dengan mempertahankan ID dan relasi pemesanan. Perubahan teks tidak menambahkan integrasi pembayaran.



## TMDB dan operasional
Katalog otomatis menggunakan daftar now playing/upcoming TMDB Indonesia, tanpa tambah film manual. Status mengikuti tanggal rilis dan hari ini di Jakarta. Admin mengelola jam tayang, harga, bioskop, alamat, dan studio. Jadwal yang sudah dipesan dikunci. Baca [panduan TMDB](docs/tmdb.md).



## Deploy ke Portainer (Docker Standalone)

File `Dockerfile` membangun aplikasi di Linux. `.dockerignore` mengecualikan `.env`, database lokal, dan hasil build Windows. `compose.standalone.yaml` adalah template **instalasi baru** aplikasi + PostgreSQL 18; Compose lokal `compose.yaml` tetap khusus development. Image berisi Prisma CLI agar migrasi bisa dijalankan sebelum server menerima request. `/api/health` menguji koneksi database tanpa menampilkan kredensial.

1. Buat repository GitHub kosong bernama `gravity` (private jika diinginkan). Push source proyek; jangan unggah `.env` atau `.local`. Cabang yang digunakan: `main`.
2. Portainer: pilih environment **Docker Standalone**, buka **Stacks > Add stack > Repository**. Isi URL repository, reference `refs/heads/main`, dan Compose path `compose.standalone.yaml`. Repository private memerlukan autentikasi Git yang diisi langsung di Portainer. Git build context harus mencakup root repository.
3. Masukkan variabel dari `.env.production.example` melalui bagian environment Portainer. Isi Google OAuth dan TMDB di sana, bukan di Git. Gunakan password PostgreSQL acak hex/alphanumeric agar aman disisipkan dalam URL koneksi. Isi salah satu kredensial TMDB.
4. Atur `AUTH_URL` menjadi origin HTTPS aplikasi. Pada Google Cloud, tambahkan authorized JavaScript origin yang sama dan redirect URI `https://DOMAIN/api/auth/callback/google`.
5. Template mengikat port aplikasi ke `127.0.0.1:3000`, untuk reverse proxy pada host server. Jika reverse proxy berada dalam container, hubungkan app dan proxy ke network Docker yang sama dan arahkan proxy ke service app port 3000; sesuaikan stack dengan network server. Untuk akses langsung lewat IP, pengikatan host dapat diubah melalui `APP_BIND_ADDRESS`, tetapi Google OAuth production memerlukan konfigurasi domain/HTTPS yang sesuai.
6. Deploy stack. Saat start, app menjalankan `prisma migrate deploy` lalu seed bioskop Jakarta yang idempotent (`SEED_DATABASE=true`), dan membuka port 3000. Setelah bootstrap, `SEED_DATABASE` dapat diubah menjadi `false`. Volume PostgreSQL menyimpan data lintas restart/redeploy.
7. Verifikasi log app dan status healthy, katalog, login Google, serta booking. Data PostgreSQL lokal di laptop **tidak otomatis berpindah** ke server.

Untuk update source berbasis `build:`, pull perubahan Git lalu pilih rebuild image di Portainer (bukan hanya pull image registry). Jika instalasi Portainer tidak mendukung build dari repository, build image di server dari checkout Git menggunakan `docker build -t gravity-cinema:TAG .`, lalu gunakan image tersebut pada stack dan hapus bagian `build`. Docker Swarm memerlukan image yang sudah dibangun dan tersedia di registry; template ini ditujukan untuk Docker Standalone.

**Jika sudah ada database/stack Gravity di server:** gunakan konfigurasi service dan volume database yang sudah ada, jangan menggantinya dengan volume baru dari template. Backup database sebelum migrasi. Pakai hostname service database dalam `DATABASE_URL`; `localhost` dalam container menunjuk container aplikasi, bukan PostgreSQL di laptop/server lain. Jangan menjalankan `prisma migrate reset` atau menghapus volume saat update.

Referensi: https://docs.portainer.io/user/docker/stacks/add dan https://docs.portainer.io/user/docker/stacks/edit


## Portainer Docker Swarm

`compose.portainer.yaml` sekarang khusus Swarm; template Standalone dipindah ke `compose.standalone.yaml`. Swarm tidak membangun image dari `build:` dan tidak menunggu `depends_on`. Entrypoint aplikasi menunggu PostgreSQL siap sebelum migrasi dan seed.

Setiap push main menjalankan GitHub Actions **Build and publish Gravity image**. Workflow membangun image tanpa kredensial production, menguji migrasi/seed/health endpoint dengan PostgreSQL sementara, lalu menerbitkan `ghcr.io/hoseajavier/gravity:latest` dan tag commit SHA. Tunggu workflow hijau sebelum redeploy.

Di Portainer, pertahankan compose path `compose.portainer.yaml`, isi environment dari `.env.production.example` (gunakan `IMAGE_TAG=latest`), lalu pull Git dan redeploy. Paket GHCR bisa private meski repository public. Untuk paket private, tambahkan registry `ghcr.io` di Portainer dengan username GitHub dan token `read:packages`, lalu pilih registry itu saat deploy; isi token langsung di Portainer. Alternatifnya, pemilik dapat memilih menjadikan package image public melalui GitHub Package settings.

Swarm membuka `APP_PORT` melalui routing mesh di server; atur firewall dan reverse proxy sesuai domain. Google OAuth production tetap memerlukan domain/HTTPS dan callback `/api/auth/callback/google`. Tidak ada publish port PostgreSQL ke host.

Database memakai volume lokal pada manager. Untuk cluster multi-manager, pin service postgres ke satu node penyimpanan tertentu sebelum dipakai menyimpan data; jangan biarkan postgres berpindah node yang tidak memiliki volume yang sama. Volume dan service database lama tetap dipertahankan saat update stack. Update app memakai satu replika dan stop-first agar migrasi selesai sebelum versi baru menerima request.
