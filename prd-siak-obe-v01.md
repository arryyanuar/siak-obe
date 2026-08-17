# Product Requirements Document (PRD): SIAK-OBE (Versi Lengkap)

**Nama Produk:** SIAK-OBE (Sistem Informasi Akademik Berbasis Outcome)
**Versi:** 2.1 (Pembaruan Adaptasi vmedulife & Visualisasi Interaktif)
**Tanggal:** Juli 2026

---

## 1. Ringkasan Eksekutif
SIAK-OBE adalah platform manajemen akademik modular yang dirancang khusus untuk memfasilitasi kerangka kerja *Outcome-Based Education* (OBE). Sistem ini dipisahkan dari operasional harian *Learning Management System* (LMS) agar dapat berfokus sebagai mesin penjaminan mutu, pemetaan kurikulum (CPL hingga Sub-CPMK), validasi instrumen evaluasi (format Aiken), dan komputasi analitik (Data Warehouse) tanpa membebani *server* transaksional utama.

## 2. Tujuan dan Sasaran (Objectives & Goals)
*   **Pemetaan Kurikulum Terotomatisasi & Presisi:** Memastikan penyelarasan konstruktif (*Constructive Alignment*) secara presisi. Mendukung pemetaan *Many-to-Many* yang efisien tanpa redudansi dan duplikasi data.
*   **Evaluasi Rigor & Validitas:** Mengotomatisasi penolakan instrumen ujian yang tidak valid secara kuantitatif.
*   **Isolasi Beban Kerja (Moduler):** Memisahkan beban *traffic* tinggi (LMS) dari beban komputasi CPU/Memori tinggi (SIAK-OBE).
*   **Pengambilan Keputusan Berbasis Data (CQI):** Memanfaatkan arsitektur *Star Schema* untuk visualisasi analitik dan *Machine Learning* secara *real-time*.

## 3. Manajemen Akses Berbasis Peran (RBAC)
Sistem menerapkan keamanan berlapis dengan otorisasi JWT (*JSON Web Tokens*).
1.  **Dosen Pengampu:** Akses batas kelas; input nilai berbasis rubrik/skor; manajemen RPS.
2.  **Panel Ahli / Validator:** Akses verifikasi kelayakan butir soal (Kalkulator Aiken).
3.  **Pimpinan Fakultas / Dekanat:** Akses *Read-Only* ke *Dashboard* Analitik CQI, pemantauan pencapaian CPL institusi, dan penarikan data akreditasi.
4.  **Mahasiswa:** Akses portofolio *Radar Kompetensi* mandiri dan riwayat nilai spesifik per komponen.
5.  **Administrator IT:** Konfigurasi referensial akademik, *pipeline* sinkronisasi, dan manajemen peran (tanpa hak ubah nilai).

## 4. Spesifikasi Fungsional (Modul Utama)

### Modul 1: Manajemen Kurikulum & Pemetaan (*Curriculum Mapping*)
*   **Peta Kurikulum Visual (Directed Acyclic Graph):** Visualisasi interaktif struktur kurikulum dari CPL -> CPMK -> Sub-CPMK -> MK. Memiliki fitur pelipatan cabang *(DAG collapse)* langsung via interaksi *node* (klik-ganda/popup) untuk menyederhanakan visualisasi pada sub-pohon tertentu.
*   **Matriks Korelasi (Tabel):** Tampilan alternatif dari peta visual berupa matriks silang (*Cross-Matrix*) yang mengindikasikan koneksi CPL terhadap tiap Mata Kuliah dan CPMK (mendukung pemetaan 1 CPMK ke multi-CPL).
*   **Pencegahan Duplikasi Mapping (Upsert):** Manajemen entitas cerdas yang menggunakan ulang (*reuse*) elemen CPMK/Sub-CPMK yang memiliki nama/kode identik dalam satu Mata Kuliah guna menghindari duplikasi *node* pada visualisasi.
*   **Manajemen RPS Terstruktur:** Penautan wajib antara bahan kajian materi dengan target Sub-CPMK spesifik.

### Modul 2: Mesin Penilaian & Validasi Instrumen (*Assessment Engine*)
*   **Kalkulator Validitas Terintegrasi:** Pencegatan instrumen ujian yang tidak mencapai batas minimum Indeks Validitas Aiken.
*   **Penilaian Berbasis Rubrik:** Antarmuka pengisian skor kualitatif yang otomatis dikonversi ke persentase ketercapaian sub-kompetensi.

### Modul 3: Pelacakan Mahasiswa & Portofolio OBE
*   **Radar Kompetensi Interaktif:** Grafik jaring laba-laba visualisasi *real-time* pencapaian CPL vs Target.
*   **Sistem Peringatan Dini Formatif:** Notifikasi *bottleneck* atau defisit kompetensi pada mahasiswa/kelas.

### Modul 4: Analitik CQI & Dashboard
*   **Visualisasi Heatmap:** Deteksi korelasi hambatan sub-kompetensi per angkatan.
*   **Proyeksi Machine Learning:** Kesiapan arsitektur data (*flat tables*) untuk prediksi kelulusan menggunakan algoritma AI.

## 5. Arsitektur Database

### A. Database Relasional (OLTP) - Transaksional
Menangani operasional input nilai harian (Normalisasi 3NF).
*   **Domain Master:** `mahasiswa`, `dosen`, `mata_kuliah`, `kelas`, `krs`.
*   **Domain Kurikulum:** `cpl`, `cpmk`, `sub_cpmk` (berelasi secara hierarkis). Telah didesain secara relasional M:N *(Many-to-Many)* khusus untuk transisi tingkat capaian dari CPL ke CPMK (kolom `cpls CPL[]`).
*   **Domain Penilaian:** `instrumen_penilaian` (terikat ke `sub_cpmk_id` untuk mencegah *orphan data*), `nilai_mahasiswa`.
*   **Domain RBAC:** `users`, `roles`, `permissions`, `role_permissions`, `user_roles`.

### B. Database Analitik (OLAP) - Data Warehouse
Dioptimalkan untuk baca/agregasi cepat (*Star Schema*).
*   **Tabel Fakta:** `fact_student_achievements` (berisi skor mentah, bobot terkonversi).
*   **Tabel Dimensi (Didenormalisasi):** `dim_student`, `dim_curriculum`, `dim_instrument`, `dim_time`.

## 6. Arsitektur Integrasi & API Gateway

### Ekstraksi & Pipeline ETL
*   Skrip ETL berjalan secara *batch* pada jam lalu lintas rendah (misal: 02.00 dini hari) atau ditenagai oleh sistem antrean (*Message Queue* seperti RabbitMQ/Redis).
*   Sistem mengekstrak, membersihkan (*cleansing*), dan memampatkan (*flatten*) struktur data transaksional sebelum dimasukkan ke dalam *Data Warehouse*.

### Spesifikasi API Gateway
*   **Format Protokol:** RESTful API murni menggunakan *payload* JSON bersarang (*nested rules*).
*   **Endpoint Sinkronisasi:** `POST /api/v1/obe/sync/assessments` (menerima data dari LMS atau sistem ujian CBT eksternal).
*   **Endpoint Analitik:** `GET /api/v1/obe/analytics/cohort/{year}` (menyuplai data ringan ke dashboard pimpinan fakultas).
*   **Keamanan:** Autentikasi ketat via *Header* JWT dan pembatasan laju (*Rate Limiting*) untuk mengamankan beban server.
