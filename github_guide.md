# Panduan Push Proyek ke GitHub (GitHub Guide)

Panduan ini menjelaskan langkah demi langkah untuk mengunggah (push) seluruh proyek **InventoryStockForm** (termasuk Web App Next.js, Google Apps Script, Skema Database, dan Dokumentasi) ke akun GitHub Anda.

---

## Langkah Kunci Sebelum Memulai: `.gitignore`
Saya sudah membuat berkas [.gitignore](file:///C:/Users/LaptopQu/Desktop/PakFajar/AntiGravity/InventoryStockForm/.gitignore) di folder utama proyek Anda. Berkas ini bertugas menyaring folder raksasa (seperti `node_modules` dan `.next`) serta data sensitif lainnya agar tidak ikut terunggah ke GitHub. Ini membuat proses upload berjalan sangat cepat dan bersih!

---

## Langkah 1: Buat Repositori Baru di Website GitHub

1. Buka browser Anda dan masuk ke akun Anda di [GitHub.com](https://github.com).
2. Di pojok kanan atas, klik tombol **`+`** (plus) > pilih **`New repository`** (Repositori baru).
3. Isi kolom konfigurasi berikut:
   * **Repository name**: `InventoryStockForm` (atau nama lain pilihan Anda).
   * **Description**: `Smart Stock Inventory Web App & Google Sheets Automation` (opsional).
   * **Public/Private**: Pilih **Private** jika Anda ingin datanya hanya bisa dilihat oleh Anda sendiri, atau **Public** jika ingin dibagikan.
   * **PENTING**: **Jangan centang** kotak *Add a README file*, *Add .gitignore*, atau *Choose a license*. Biarkan semuanya kosong!
4. Klik tombol hijau **`Create repository`** di bagian bawah.
5. Anda akan dialihkan ke halaman repositori baru Anda. **Salin (copy) link HTTPS repositori** tersebut yang berakhiran `.git` (contoh: `https://github.com/username/InventoryStockForm.git`).

---

## Langkah 2: Jalankan Perintah Git di Terminal / VS Code

Buka terminal Anda di folder utama proyek (`C:\Users\LaptopQu\Desktop\PakFajar\AntiGravity\InventoryStockForm`), lalu jalankan perintah-perintah Git di bawah ini secara berurutan:

### 1. Inisialisasi Git lokal
Perintah ini untuk membuat folder repositori Git lokal di komputer Anda:
```bash
git init
```

### 2. Tambahkan berkas ke antrean Git
Perintah ini akan memilih semua berkas Anda (kecuali yang diabaikan di `.gitignore`):
```bash
git add .
```

### 3. Buat Commit Pertama
Perintah ini untuk membungkus dan memberi nama pada berkas-berkas yang akan diunggah:
```bash
git commit -m "Initial commit - Smart Stock Inventory Web App & Google Sheet Integration"
```

### 4. Ubah nama branch utama menjadi `main`
```bash
git branch -M main
```

### 5. Hubungkan repositori lokal ke GitHub
Tempelkan (paste) link HTTPS repositori yang Anda salin dari Langkah 1 ke dalam perintah ini:
```bash
git remote add origin SALIN_LINK_GIT_ANDA_DI_SINI
```
*(Contoh: `git remote add origin https://github.com/username/InventoryStockForm.git`)*

### 6. Unggah (Push) berkas ke GitHub!
```bash
git push -u origin main
```

---

## Langkah 3: Verifikasi di GitHub
Setelah proses upload selesai (100%), kembali ke halaman browser GitHub Anda dan **refresh halaman**. Seluruh kode web app, skema `.md`, dokumen panduan, dan Google Apps Script Anda sekarang sudah tersimpan dengan aman di cloud GitHub!

---

*Jika Anda menghadapi kendala otentikasi (seperti diminta memasukkan username/password atau Token GitHub saat melakukan `git push`), beri tahu saya agar saya bisa memandu Anda menyelesaikannya!*
