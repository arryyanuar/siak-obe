# SIAK OBE (Sistem Informasi Akademik - Outcome Based Education)

Proyek ini terdiri dari aplikasi **Frontend** (Next.js) dan **Backend** (Node.js + Express + Prisma) yang menggunakan *database* **SQLite** (berbentuk file lokal).

## 🚀 Prasyarat (*Prerequisites*)

Pastikan Anda telah menginstal:
- [Node.js](https://nodejs.org/) (versi 18.x atau lebih baru)
- Git

---

## ⚡ Panduan Praktis Menjalankan Aplikasi

Aplikasi ini memiliki dua bagian yang harus dijalankan secara bersamaan di **dua terminal yang berbeda**.

### Terminal 1: Menjalankan Backend (API & Database)

Buka terminal pertama di folder utama proyek (`siak-obe/`), lalu jalankan:

```bash
cd backend
npm install
npm run dev
```

*(Catatan: Karena menggunakan SQLite, database otomatis aktif dan berjalan bersamaan dengan backend Anda).*

### Terminal 2: Menjalankan Frontend (Antarmuka Web)

Buka terminal kedua (terminal baru) di folder utama proyek (`siak-obe/`), lalu jalankan:

```bash
cd frontend
npm install
npm run dev
```

### 🌐 Akses Aplikasi
Setelah kedua terminal di atas berjalan tanpa *error*, buka *browser* Anda dan kunjungi:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🛑 Cara Menghentikan Aplikasi

Untuk mematikan *server*, cukup buka masing-masing terminal (Terminal 1 dan Terminal 2), lalu tekan tombol `Ctrl + C` pada *keyboard* Anda.

---

## 🔄 Setup Khusus (Hanya Sesekali)

Jika Anda baru saja mengambil kode terbaru (*git pull*) dan ada perubahan struktur tabel *database* dari tim Anda, jalankan perintah ini di terminal backend agar *database* Anda ikut terbarui:
```bash
cd backend
npm run setup
```
