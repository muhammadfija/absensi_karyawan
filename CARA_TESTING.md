# CARA TESTING SISTEM

## 1. BUKA BROWSER CONSOLE
Tekan **F12** di browser untuk membuka Developer Tools

## 2. TEST LOGIN

### Langkah:
1. Buka http://localhost:5173
2. Masukkan:
   - Email: admin@gmail.com
   - Password: Hapiz121314
3. Klik "Sign In"

### Yang Harus Muncul di Console:
```
Attempting login...
Login response: { message: "Login success", token: "...", user: {...} }
User loaded: { id: 1, name: "Administrator", email: "admin@gmail.com", role: "admin", ... }
ProtectedRoute - user: {...}, loading: false, allowedRoles: ["admin"]
```

### Jika Berhasil:
- Redirect ke `/admin/dashboard`
- Tidak ada error di console

### Jika Gagal:
- Lihat error di console
- Error akan menunjukkan masalah spesifik

## 3. TEST REGISTER

### Langkah:
1. Klik "Sign Up" atau buka http://localhost:5173/register
2. Masukkan:
   - Nama: Test User
   - Email: test@example.com (email baru yang belum pernah dipakai)
   - Password: password123 (minimal 8 karakter)
3. Klik "Daftar Sekarang"

### Yang Harus Muncul di Console:
```
Attempting registration...
Register response: { message: "Registrasi berhasil! ...", user: {...} }
```

### Jika Berhasil:
- Muncul halaman sukses dengan centang hijau
- Pesan: "Registrasi berhasil! Akun Anda sedang menunggu persetujuan Admin."

### Jika Gagal:
- Lihat error di console
- Kemungkinan:
  - "The email has already been taken" = Email sudah dipakai
  - "The password must be at least 8 characters" = Password kurang dari 8 karakter

## 4. COMMON ERRORS & SOLUTIONS

### Error: "register is not a function"
**Penyebab**: AuthProvider tidak terpasang dengan benar
**Solusi**: Sudah diperbaiki di main.jsx

### Error: "Cannot read properties of undefined (reading 'role')"
**Penyebab**: User object null/undefined
**Solusi**: Sudah diperbaiki dengan null checks di App.jsx

### Error: "Server tidak terjangkau"
**Penyebab**: Backend tidak running
**Solusi**: 
```bash
cd c:\laragon\www\absensi\backend
php artisan serve
```

### Error: CORS
**Penyebab**: CORS middleware belum aktif
**Solusi**: Sudah diperbaiki dengan HandleCors.php

## 5. RESTART APLIKASI

Jika masih ada masalah, restart kedua server:

### Stop (Ctrl+C di kedua terminal)

### Backend:
```bash
cd c:\laragon\www\absensi\backend
php artisan config:clear
php artisan serve
```

### Frontend (terminal baru):
```bash
cd c:\laragon\www\absensi\frontend
npm run dev
```

### Refresh Browser:
Tekan **Ctrl + F5** untuk hard refresh

## 6. VERIFIKASI

### Cek Backend Running:
Buka http://127.0.0.1:8000 di browser
Harus muncul halaman Laravel

### Cek Frontend Running:
Buka http://localhost:5173 di browser
Harus muncul halaman login

### Cek API:
Buka http://127.0.0.1:8000/api/user di browser
Harus muncul: {"message":"Unauthenticated."}
(Ini normal karena belum login)

## 7. SCREENSHOT UNTUK DEBUGGING

Jika masih error, ambil screenshot:
1. Error message di halaman
2. Console log (F12 > Console tab)
3. Network tab (F12 > Network tab) - filter: XHR
