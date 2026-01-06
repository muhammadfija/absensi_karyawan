# Sistem Absensi Karyawan (Decoupled)

Sistem ini terdiri dari dua bagian: Backend (Laravel) dan Frontend (React).

## Persiapan Awal

### 1. Backend (Laravel)
Masuk ke folder backend dan jalankan perintah berikut:

```bash
cd backend

# Install dependencies (Penting! Karena proses otomatis mungkin terhenti)
composer install

# Setup Environment (.env sudah disiapkan, jika belum ada copy dari .env.example)
# Pastikan konfigurasi Database di .env benar.

# Generate Key & Migrate Database
php artisan key:generate
php artisan migrate

# Jalankan Server
php artisan serve
```

### 2. Frontend (React)
Masuk ke folder frontend dan jalankan:

```bash
cd frontend

# Install dependencies (Sudah terinstall, tapi jalankan jika perlu)
npm install

# Jalankan Development Server
npm run dev
```

Akses aplikasi di: `http://localhost:5173`

## Fitur Utama
- **Login Admin & Karyawan**.
- **Dashboard Admin**: Melihat statistik dan data karyawan.
- **Dashboard Karyawan**: Absensi (Masuk/Pulang) dengan Geolocation.
- **Manajemen Karyawan**: (Via API).

## Struktur Kode
- **Backend**: Controllers di `app/Http/Controllers`, Models di `app/Models`, Routes di `routes/api.php`.
- **Frontend**: Pages di `src/pages`, Components di `components`, Context di `context`.

## Desain
Desain menggunakan "Vanilla CSS" dengan sistem variabel modern untuk tampilan yang bersih dan profesional (`src/index.css`).
