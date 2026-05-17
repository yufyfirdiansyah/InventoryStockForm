# Skema Tabel Google Sheet (Database Schema)

Gunakan panduan skema tabel di bawah ini untuk membuat lembar kerja (sheets) beserta kolom header di Google Spreadsheet Anda. Pastikan nama sheet dan nama kolom ditulis dengan huruf besar/kecil yang sama persis (case-sensitive).

---

## 1. Sheet: `Transactions_Log`
Sheet utama untuk mencatat seluruh riwayat input dari Web Form (baik transaksi BUY maupun SELL).

| Kolom | Nama Kolom (Header Baris 1) | Tipe Data | Deskripsi | Contoh Data |
| :---: | :--- | :--- | :--- | :--- |
| **A** | `ID` | String (UUID) | ID unik otomatis yang dihasilkan oleh Web App | `f81d4fae-7dec-11d0-a765-00a0c91e6bf6` |
| **B** | `Timestamp` | Datetime | Tanggal & waktu otomatis sistem mencatat transaksi | `17/05/2026 22:30:15` |
| **C** | `Tanggal_Transaksi` | Date | Tanggal transaksi yang diinput oleh user | `17/05/2026` |
| **D** | `Jam_Transaksi` | Time | Jam transaksi yang diinput oleh user (WIB) | `09:30` |
| **E** | `Nama_Trader` | String | Nama trader (`Yufy Firdiansyah` / `Rahmat Fadjar Hadi`) | `Yufy Firdiansyah` |
| **F** | `Ticker` | String | Kode/Simbol saham (selalu huruf besar) | `BBRI` |
| **H** | `Aksi` | String | Jenis transaksi (`BUY` atau `SELL`) | `BUY` |
| **I** | `Harga` | Number (IDR) | Harga beli atau jual per lembar saham | `4500` |
| **J** | `Lot` | Number | Jumlah lot transaksi (1 lot = 100 lembar) | `50` |
| **K** | `Komisi` | Number (IDR) | Fee transaksi (komisi sekuritas) | `33750` |
| **L** | `Total_Value` | Number (IDR) | Nilai transaksi kotor (`Harga * Lot * 100`) | `22500000` |
| **M** | `Kondisi` | String | Kondisi transaksi (`Buy` / `No Trade` / `Sell diatas 4%` / `Sell dibawah 4% / Cut Loss`) | `Buy` |
| **N** | `Bukti_Screenshot` | String (URL) | Link file bukti screenshot yang diupload | `https://drive.google.com/...` |

---

## 2. Sheet: `Inventory_Lots`
Sheet untuk melacak lot saham yang sedang terbuka (OPEN) beserta harga modal kotor (COGS) dan target harga jual minimal.

| Kolom | Nama Kolom (Header Baris 1) | Tipe Data | Deskripsi | Rumus / Cara Kerja |
| :---: | :--- | :--- | :--- | :--- |
| **A** | `ID_Beli` | String (UUID) | Menghubungkan kembali ke ID transaksi BUY di `Transactions_Log` | Diisi otomatis saat transaksi BUY disubmit |
| **B** | `Ticker` | String | Kode/Simbol saham | Diambil dari transaksi BUY |
| **C** | `Tanggal_Beli` | Date | Tanggal pembelian | Diambil dari transaksi BUY |
| **D** | `Harga_Beli` | Number (IDR) | Harga beli per lembar saham | Diambil dari transaksi BUY |
| **E** | `Komisi_Beli` | Number (IDR) | Komisi pembelian | Diambil dari transaksi BUY |
| **F** | `Lot_Awal` | Number | Jumlah lot awal yang dibeli | Diambil dari transaksi BUY |
| **G** | `Lot_Tersisa` | Number | Jumlah lot sisa yang belum terjual | Diupdate berkurang otomatis setiap ada transaksi SELL |
| **H** | `Target_Sell_Price_4Pct` | Number (IDR) | Target harga jual per lembar saham agar untung bersih tepat 4% | Dihitung otomatis menggunakan formula Apps Script |
| **I** | `Status` | String | Status lot (`OPEN` jika `Lot_Tersisa > 0`, `CLOSED` jika `Lot_Tersisa = 0`) | Diupdate otomatis oleh Apps Script |

---

## 3. Sheet: `Realized_PnL`
Sheet hasil kalkulasi otomatis (matched ledger) untuk mencatat keuntungan atau kerugian bersih setiap lot saham yang berhasil terjual.

| Kolom | Nama Kolom (Header Baris 1) | Tipe Data | Deskripsi | Rumus / Cara Kerja |
| :---: | :--- | :--- | :--- | :--- |
| **A** | `ID_Jual` | String (UUID) | Menghubungkan ke ID transaksi SELL di `Transactions_Log` | Diisi otomatis saat matching terjadi |
| **B** | `ID_Beli_Matched` | String (UUID) | Menghubungkan ke ID_Beli lot yang dicocokkan di `Inventory_Lots` | Diisi otomatis saat matching terjadi |
| **C** | `Ticker` | String | Kode/Simbol saham | Diambil dari transaksi |
| **D** | `Tanggal_Jual` | Date | Tanggal penjualan dilakukan | Diambil dari transaksi SELL |
| **E** | `Lot_Terjual` | Number | Jumlah lot yang berhasil dicocokkan | Maksimal sebesar `Lot_Tersisa` dari lot beli yang dicocokkan |
| **F** | `COGS` | Number (IDR) | Harga modal bersih termasuk komisi beli (`Harga_Beli * Lot * 100 + Proportional_Komisi_Beli`) | Dihitung otomatis |
| **G** | `Net_Sell_Value` | Number (IDR) | Nilai penjualan bersih setelah dikurangi komisi jual (`Harga_Jual * Lot * 100 - Proportional_Komisi_Jual`) | Dihitung otomatis |
| **H** | `Realized_Profit` | Number (IDR) | Keuntungan/kerugian bersih dalam Rupiah (`Net_Sell_Value - COGS`) | Dihitung otomatis |
| **I** | `Profit_Percentage` | String (%) | Persentase keuntungan bersih kotor (`Realized_Profit / COGS * 100`) | Dihitung otomatis (dalam %) |
| **J** | `Status` | String | Status kecocokan (`TARGET MET` jika untung >= 4%, `TARGET NOT MET / CUT LOSS` jika < 4%) | Dihitung otomatis |
