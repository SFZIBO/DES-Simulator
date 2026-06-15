# DES Simulator — Visualisasi Data Encryption Standard

Aplikasi web interaktif untuk memvisualisasikan seluruh proses algoritma **DES (Data Encryption Standard)**, mulai dari pembangkitan kunci (key schedule) hingga enkripsi dan dekripsi 16-round Feistel. Dibuat sebagai proyek tugas Mata Kuliah Kriptografi, Semester Genap 2025/2026.

Seluruh logika DES diimplementasikan sendiri dari nol menggunakan JavaScript murni (vanilla), **tanpa library kriptografi pihak ketiga** (seperti CryptoJS).

---

## ✨ Fitur

- Input plaintext/ciphertext dan kunci dalam format **hex (16 digit)** atau **biner (64 bit)**
- Mode **Enkripsi** dan **Dekripsi**
- Visualisasi lengkap **Key Schedule**: PC-1, pembagian C0/D0, pergeseran (LS) per round, PC-2, hingga K1–K16
- Visualisasi **Initial Permutation (IP)** dan pembagian L0/R0
- **16 round Feistel** yang dapat diklik satu per satu untuk melihat detail:
  - Ekspansi E (32 → 48 bit)
  - XOR dengan subkunci
  - Lookup 8 S-Box (baris, kolom, nilai output)
  - Permutasi P
  - XOR akhir dan swap L/R
- **Final Permutation (IP⁻¹)** dan hasil akhir (biner & hex)
- Tabel referensi statis seluruh 8 S-Box DES
- Tombol **Reset/Clear**
- Tombol **Verifikasi Round-Trip** (enkripsi → dekripsi, atau sebaliknya, lalu dibandingkan dengan input asli)

---

## 📁 Struktur File

```
des-app/
├── index.html   # Struktur halaman & layout UI
├── style.css    # Tema visual (blueprint/schematic)
├── des.js       # Seluruh logika algoritma DES (murni, tanpa library)
└── app.js       # Penghubung logika DES dengan tampilan (render UI)
```

---

## 🚀 Cara Menggunakan

### 1. Menjalankan secara lokal

Karena aplikasi ini 100% berjalan di sisi klien (browser), tidak memerlukan backend atau instalasi dependensi apa pun.

**Opsi A — Buka langsung:**
Klik dua kali pada `index.html`, atau buka file tersebut melalui browser (Chrome/Firefox/Edge).

> Catatan: beberapa browser membatasi pemuatan file lokal (`file://`). Jika halaman tidak tampil dengan benar, gunakan Opsi B.

**Opsi B — Jalankan local server (disarankan):**

```bash
# Masuk ke folder proyek
cd des-app

# Jalankan server sederhana dengan Python
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser.

### 2. Menggunakan aplikasi

1. **Pilih mode** — klik tombol **Enkripsi** atau **Dekripsi** pada bagian *Mode Operasi*.
2. **Masukkan data**:
   - Kolom **Plaintext/Ciphertext**: 64-bit, dalam format hex (16 digit, contoh `0123456789ABCDEF`) atau biner (64 karakter `0`/`1`).
   - Kolom **Kunci (Key)**: 64-bit, format sama seperti di atas (contoh `133457799BBCDFF1`).
3. Klik **▶ Jalankan Proses DES** untuk melihat seluruh tahapan:
   - Hasil akhir (output) — ditampilkan di bagian paling atas untuk orientasi cepat
   - Key Schedule (K1–K16)
   - Initial Permutation (IP) → L0/R0
   - 16 Round Feistel — klik setiap kartu round untuk membuka/menutup rincian
   - Final Permutation (IP⁻¹) → output akhir
4. Klik **⟲ Verifikasi Round-Trip** untuk menjalankan proses kebalikan secara otomatis (misalnya jika mode = Enkripsi, aplikasi akan mendekripsi ulang hasilnya) dan membandingkan dengan input asli. Status **BERHASIL/GAGAL** akan ditampilkan.
5. Klik **✕ Reset / Clear** untuk mengosongkan input dan kembali ke kondisi awal.

### 3. Contoh nilai uji (test vector standar DES)

Gunakan nilai berikut untuk memverifikasi aplikasi terhadap test vector DES yang umum dipakai:

| Parameter | Hex |
|---|---|
| Plaintext | `0123456789ABCDEF` |
| Kunci | `133457799BBCDFF1` |
| Ciphertext (hasil enkripsi) | `85E813540F0AB405` |
| Subkunci K1 | `1B02EFFC7072` |

Jika nilai ciphertext yang dihasilkan aplikasi sama dengan `85E813540F0AB405`, maka implementasi sudah benar.

---

## 🔧 Detail Teknis

| Komponen | Spesifikasi |
|---|---|
| Ukuran blok | 64 bit |
| Ukuran kunci | 64 bit (56 bit efektif setelah PC-1) |
| Jumlah round | 16 |
| Struktur | Jaringan Feistel |
| Permutasi | IP, IP⁻¹, PC-1, PC-2, E (ekspansi), P |
| Substitusi | 8 buah S-Box (4×16) |
| Frontend | HTML5, CSS3, JavaScript (vanilla, tanpa framework/library eksternal) |

### Catatan implementasi penting

- **Subkunci untuk dekripsi**: urutan K1–K16 dibalik (digunakan sebagai K16 → K1) saat mode dekripsi, sesuai sifat simetris jaringan Feistel.
- **Swap terakhir**: pada round ke-16, swap L/R *tidak* dilakukan — output round terakhir digabung sebagai **R16 + L16** sebelum masuk ke IP⁻¹. Hal ini ditangani secara eksplisit dalam `des.js`.
- **Validasi input**: input divalidasi harus berupa 64 bit (biner, hanya karakter `0`/`1`) atau 16 digit hex (`0-9`, `A-F`). Jika tidak sesuai, akan muncul pesan error.

---

## 🌐 Deployment ke Domain `.my.id`

Karena aplikasi ini hanya terdiri dari file statis (`HTML`, `CSS`, `JS`), dapat dihosting di berbagai layanan static hosting, contoh:

1. **GitHub Pages** (gratis, lalu arahkan domain `.my.id` via custom domain/CNAME)
2. **Netlify / Vercel** (gratis, drag-and-drop folder `des-app/`)
3. **Hosting cPanel biasa** — upload seluruh isi folder `des-app/` ke `public_html/`

Pastikan keempat file (`index.html`, `style.css`, `des.js`, `app.js`) berada pada folder/level yang sama agar referensi path (`<link>` dan `<script src>`) tetap valid.

---

## 📚 Referensi

- National Institute of Standards and Technology (NIST), *Data Encryption Standard (DES)*, FIPS PUB 46-3.
- Test vector DES standar digunakan untuk validasi implementasi (lihat tabel di atas).

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik (Tugas Mata Kuliah Kriptografi, Semester Genap 2025/2026). Bebas digunakan untuk pembelajaran.
