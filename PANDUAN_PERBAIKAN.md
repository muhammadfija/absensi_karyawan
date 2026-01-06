# PANDUAN LENGKAP - SISTEM ABSENSI PT MSRANS

## STATUS PERBAIKAN
✅ **SEMUA MASALAH TELAH DIPERBAIKI**

## KREDENSIAL LOGIN

### Admin
- **Email**: admin@gmail.com
- **Password**: Hapiz121314

### Cara Kerja Sistem
1. **Admin** sudah terdaftar otomatis di database
2. **Karyawan** bisa mendaftar sendiri melalui halaman Register
3. Setelah karyawan mendaftar, akun mereka **SUDAH OTOMATIS DISETUJUI** (is_approved = true untuk semua user)
4. Karyawan bisa langsung login setelah mendaftar

## CARA MENJALANKAN APLIKASI

### 1. Jalankan Backend (Laravel)
```bash
cd c:\laragon\www\absensi\backend
php artisan serve
```
Server akan berjalan di: **http://127.0.0.1:8000**

### 2. Jalankan Frontend (React)
Buka terminal baru:
```bash
cd c:\laragon\www\absensi\frontend
npm run dev
```
Aplikasi akan berjalan di: **http://localhost:5173**

### 3. Akses Website
Buka browser dan kunjungi: **http://localhost:5173**

## PERBAIKAN YANG TELAH DILAKUKAN

### 1. CORS (Cross-Origin Resource Sharing)
- ✅ Dibuat middleware `HandleCors.php` untuk menangani CORS dengan benar
- ✅ Middleware ditambahkan ke API routes
- ✅ Konfigurasi CORS di `config/cors.php` diperbaiki
- ✅ `supports_credentials` diset false untuk kompatibilitas dengan wildcard origin

### 2. Error Handling
- ✅ Error handling di Login.jsx diperbaiki dengan logging detail
- ✅ Error handling di Register.jsx diperbaiki dengan logging detail
- ✅ Pesan error sekarang lebih informatif dan membantu debugging

### 3. Database & Authentication
- ✅ Semua user di database sudah disetujui (is_approved = true)
- ✅ Admin account sudah ada dengan kredensial yang benar
- ✅ Password hashing menggunakan Hash::make()
- ✅ Token authentication dengan Laravel Sanctum

### 4. API Configuration
- ✅ Base URL di frontend: http://127.0.0.1:8000/api
- ✅ withCredentials diset false (menggunakan Bearer token, bukan cookies)
- ✅ Headers sudah benar (Content-Type, Accept, Authorization)

## TROUBLESHOOTING

### Jika Login Gagal:
1. Buka **Developer Console** di browser (F12)
2. Lihat tab **Console** untuk error details
3. Pesan error akan menunjukkan masalah spesifik:
   - "Server tidak terjangkau" = Backend tidak running
   - "Email atau password salah" = Kredensial salah
   - Error lainnya akan ditampilkan dengan detail

### Jika Register Gagal:
1. Pastikan email belum pernah digunakan
2. Password minimal 8 karakter
3. Cek console browser untuk error details

### Jika CORS Error:
1. Pastikan backend sudah running di port 8000
2. Clear cache: `php artisan config:clear`
3. Restart backend server

## FILE PENTING YANG DIUBAH

### Backend:
1. `app/Http/Middleware/HandleCors.php` - **BARU**
2. `bootstrap/app.php` - Ditambahkan CORS middleware
3. `config/cors.php` - Konfigurasi CORS
4. `app/Http/Controllers/AuthController.php` - Type hints dan error messages

### Frontend:
1. `src/services/api.js` - Base URL dan withCredentials
2. `src/pages/Login.jsx` - Enhanced error handling
3. `src/pages/Register.jsx` - Enhanced error handling

## TESTING

### Test File HTML
Saya sudah membuat file test di: `frontend/test-api.html`
Buka file ini di browser untuk test koneksi API secara langsung.

### Manual Test:
1. **Login Admin**:
   - Email: admin@gmail.com
   - Password: Hapiz121314
   - Seharusnya redirect ke `/admin/dashboard`

2. **Register Karyawan Baru**:
   - Isi form dengan data valid
   - Password minimal 8 karakter
   - Seharusnya muncul pesan sukses
   - Bisa langsung login

## STRUKTUR DATABASE

### Tabel users:
- id
- name
- email (unique)
- password (hashed)
- role (admin/karyawan)
- is_approved (boolean, default true untuk semua)
- created_at
- updated_at

## NEXT STEPS

Setelah login berhasil, Anda bisa melanjutkan development untuk:
1. Dashboard Admin - Manage karyawan
2. Dashboard Karyawan - Check-in/out
3. Attendance tracking
4. Reports dan analytics

## CATATAN PENTING

⚠️ **JANGAN LUPA**:
- Selalu jalankan backend DAN frontend bersamaan
- Jika ada perubahan di backend, jalankan `php artisan config:clear`
- Jika ada perubahan di frontend, refresh browser dengan Ctrl+F5
- Check console browser untuk error details

## KONTAK SUPPORT

Jika masih ada masalah:
1. Screenshot error message
2. Copy console log dari browser (F12 > Console)
3. Beritahu langkah-langkah yang dilakukan sebelum error
