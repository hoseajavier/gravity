# Mengaktifkan Google OAuth untuk Gravity

**Status saat ini:** fitur admin dinonaktifkan dan disimpan untuk pengembangan selanjutnya. Pengunjung bebas melihat film; booking wajib login Google. Jadwal tujuh hari dibuat otomatis dengan harga Rp50.000 pada hari kerja / Rp65.000 akhir pekan. Lihat [alur pengguna](user-flow.md). Referensi pengelolaan admin di bawah merupakan rencana pengembangan.

Implementasi login tersedia, tetapi Google OAuth harus diaktifkan dengan kredensial milik proyek Google Cloud kamu. Jangan kirim Client Secret ke chat atau commit ke Git.

## 1. Buat project Google Cloud

Buka https://console.cloud.google.com/ lalu buat/pilih project, misalnya Gravity Cinema.

## 2. Siapkan Google Auth Platform

Buka Google Auth Platform (pada UI lain: APIs & Services > OAuth consent screen).

- Branding: nama aplikasi Gravity Cinema, email dukungan, dan email kontak pengembang.
- Audience: External jika akun yang dipakai bukan satu organisasi Google Workspace.
- Jika aplikasi masih Testing, tambahkan email Google milikmu pada Test users.
- Data Access: login ini hanya membutuhkan openid, email, dan profile. Tidak memerlukan akses Gmail, Drive, atau Google Calendar.

## 3. Buat OAuth Client

Buka Clients > Create client (atau APIs & Services > Credentials > Create credentials > OAuth client ID).

Pilih Application type: Web application.

Authorized JavaScript origins:

```text
http://localhost:3000
```

Authorized redirect URIs:

```text
http://localhost:3000/api/auth/callback/google
```

Host, port, protokol, dan path harus sama persis. Jangan menggunakan callback 127.0.0.1 jika membuka aplikasi dengan localhost. Untuk hosting production, tambahkan domain HTTPS production dan callback dengan path yang sama.

## 4. Isi .env lokal

AUTH_SECRET sudah dibuat otomatis pada komputer ini. Lengkapi hanya dua baris yang masih kosong:

```dotenv
AUTH_GOOGLE_ID=client-id-kamu.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=client-secret-kamu
AUTH_URL=http://localhost:3000
AUTH_TRUST_HOST=true
```

AUTH_TRUST_HOST=true sesuai setup lokal ini. Pada deployment, gunakan origin/host yang dikontrol dan proxy yang dipercaya; jangan mengekspos aplikasi dengan Host header bebas.

Pada komputer baru, buat AUTH_SECRET acak minimal 32 karakter. Contoh PowerShell:

```powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

Salin hasilnya ke AUTH_SECRET di .env. Secret tidak memakai prefix NEXT_PUBLIC_.

## 5. Restart aplikasi dan uji

```powershell
npm run db:local:start
npm run dev
```

Buka http://localhost:3000/signin, klik Lanjutkan dengan Google, lalu pilih akun Google yang sudah didaftarkan sebagai test user.

Akun pertama otomatis tersimpan dengan role USER. Google harus mengembalikan email terverifikasi. Tidak tersedia login password, akun demo publik, atau jalur bypass autentikasi.

## 6. Promosi role melalui DBeaver

Setelah akun pernah login sekali, buka SQL Editor pada database gravity_catalog:

```sql
SELECT id, name, email, role FROM users ORDER BY "createdAt" DESC;

-- Ganti dengan email akun yang benar-benar telah login.
UPDATE users SET role = 'ADMIN', "updatedAt" = NOW()
WHERE email = 'email-admin-kamu@gmail.com';

-- Opsional untuk akun pemilik/super admin:
UPDATE users SET role = 'SUPER_ADMIN', "updatedAt" = NOW()
WHERE email = 'email-pemilik-kamu@gmail.com';

-- Menurunkan kembali akses:
UPDATE users SET role = 'USER', "updatedAt" = NOW()
WHERE email = 'email-admin-kamu@gmail.com';
```

ADMIN dan SUPER_ADMIN memiliki akses dashboard /admin. USER tidak memiliki akses data admin. Tidak ada endpoint atau form publik untuk mengubah role; pengelola mengubahnya langsung di database sesuai permintaan. Role diambil dari database pada pemeriksaan sesi, sehingga perubahan berlaku pada request berikutnya; refresh halaman untuk memperbarui tampilan.

## Profil, tiket, dan navigasi berdasarkan role

- /profile: ubah nama tampilan, nomor telepon opsional, dan kota opsional. Email Google tidak dapat diubah lewat aplikasi.
- Pemesanan selalu memakai nama dan email akun dari database; field di form hanya menampilkan identitas.
- /tickets mengambil pemesanan berdasarkan userId akun yang sedang login. Tiket tidak lagi bergantung pada local storage.
- Tiket demo lama tanpa userId tetap ada sebagai data historis; tidak otomatis diklaim akun berdasarkan nama/email.
- Snapshot nama/email disimpan pada pemesanan, sehingga perubahan profil tidak mengubah identitas tiket lama.
- Keluar mengakhiri sesi saat ini. Masuk kembali dengan akun sama memulihkan akses ke tiketnya.
- Area admin memiliki navbar atas khusus (menu lipat pada ponsel): Dashboard, Daftar Film, Jadwal Tayang, Bioskop & Studio, Pemesanan, dan Pengguna. Dashboard memiliki pintasan tugas. Halaman operasional menampilkan data database dan pencarian film, pemesanan, serta pengguna; film diambil otomatis dari TMDB; jadwal, harga, bioskop dan studio dapat dikelola melalui UI. Pengubahan role tetap hanya melalui database.

## Troubleshooting

- Tombol Google nonaktif: AUTH_GOOGLE_ID atau AUTH_GOOGLE_SECRET belum diisi; restart server setelah mengisi.
- redirect_uri_mismatch: samakan callback Google Cloud dengan http://localhost:3000/api/auth/callback/google.
- Access blocked: tambahkan email di Test users jika aplikasi masih Testing.
- OAuthAccountNotLinked: gunakan akun Google yang semula digunakan untuk akun tersebut; penggabungan akun otomatis tidak diaktifkan.
- Koneksi database gagal: jalankan npm run db:local:start.

Rujukan: https://authjs.dev/getting-started/providers/google dan https://developers.google.com/identity/protocols/oauth2/web-server.


