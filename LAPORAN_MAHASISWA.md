# Laporan Praktik Keamanan — Pertemuan 12

Nama: Muhammad Faiz Fathurahman
NIM: 12523032
Repository GitHub: (belum di-push; isi URL repo setelah dibuat)

## 1. Dependency audit
Perintah yang dijalankan:
- `bun install`
- `bun audit`

Hasil asli (temuan / tidak ada temuan / gagal mengakses registry):
- `bun install`: "Checked 3 installs across 4 packages (no changes)" (`bun.lock` sudah ada).
- `bun audit`: "No vulnerabilities found (checked 3 packages)".

Analisis:
- Tidak ada temuan pada dependency terpasang saat ini (hanya devDependency `bun-types`). Ini bukan bukti project aman selamanya; audit hanya mencocokkan versi dengan advisory yang sudah diketahui.
- Latihan baca severity (`simulasi/CONTOH_LAPORAN_AUDIT.md`, fiktif): "High" (sample-parser 1.0.0) diprioritaskan dulu (dampak/eksploitasi lebih serius) — cek advisory, pilih upgrade patch/minor yang aman, lalu `bun test` dan audit ulang. "Moderate" (sample-helper 2.1.0) ditinjau dampak/pemakaiannya lalu diperbarui bila relevan. Tidak asal upgrade mayor.

Tindakan:
- Tidak ada upgrade dependency karena tidak ada temuan. Lockfile dipastikan ada agar audit konsisten.

Bukti pemeriksaan ulang:
- `bun audit` ulang: "No vulnerabilities found (checked 3 packages)".

## 2. Konfigurasi rahasia
Temuan:
- `.env` ada di folder kerja (nilai lokal). File ini tidak boleh di-commit.
- `config/demo-credentials.txt` berisi token/password dummy (`DEMO_API_TOKEN`, `DEMO_PASSWORD`) yang sengaja disimpan di repo sebagai contoh buruk; pola ini berisiko untuk rahasia sungguhan karena riwayat Git bisa menyebar/tersalin.
- `compose.yaml` sudah benar: kredensial DB diambil dari environment variable (`${...}`), bukan hardcode.
- `.env.example` hanya placeholder (`ganti_password_*`), aman sebagai contoh.

Bukti:
- `.gitignore` memuat `.env` dan `.env.*` (pengecualian `!.env.example`).
- `Test-Path .env` => `True` (file lokal ada).
- `config/demo-credentials.txt` berisi nilai dummy dan tidak dipakai aplikasi (`src/index.ts` membaca `process.env`).

Perbaikan:
- Tidak mengubah `compose.yaml`/`.env.example` karena sudah memisahkan konfigurasi dengan benar.
- Memastikan `.env` tetap di-ignore. `config/demo-credentials.txt` dibiarkan sebagai artefak latihan audit (bertanda "HANYA DUMMY") sesuai instruksi; tidak ada kredensial sungguhan.
- Nilai nyata harus disimpan di `.env` lokal / secret manager CI, bukan di source code.

Verifikasi Git:
- Workspace ini bukan repository Git (`git status`/`git check-ignore` gagal: "not a git repository"), jadi `git check-ignore -v .env` belum bisa dibuktikan di sini.
- Bukti aturan ignore: `.gitignore` memuat `.env`, `.env.*`, `!.env.example`. Setelah repo di-init/push, verifikasi dengan `git check-ignore -v .env` (harus cocok `.gitignore`) dan pastikan `git status` tidak menampilkan `.env`.

## 3. Validasi dan tampilan web
Hasil `bun test` sebelum:
- `bun test`: 10 pass, 0 fail (10 expect() calls) — `tests/validation.test.ts`.

Masalah yang ditemukan:
- `src/validation.ts` sudah memenuhi aturan tes (cek tipe string/number, trim, panjang 1..60, integer, >0, <=1_000_000_000, NaN tertolak oleh `Number.isInteger`).
- `public/index.html` merender produk dengan `li.innerHTML = \`${product.name} — Rp${product.price}\`;` sehingga string dari data/pengguna bisa ditafsirkan sebagai HTML (risiko XSS).

Perubahan yang dibuat:
- `public/index.html`: ganti `innerHTML` menjadi `textContent` saat menampilkan nama/harga produk agar diperlakukan sebagai teks biasa, bukan HTML.

Hasil `bun test` setelah:
- `bun test`: 10 pass, 0 fail.

Penjelasan keamanan query database:
- `src/index.ts` memakai parameterized query Bun SQL: `` await db`INSERT INTO products (name, price) VALUES (${name}, ${price})` ``. Nilai `${name}`/`${price}` dikirim sebagai parameter data, bukan dirangkai ke string SQL, sehingga struktur perintah tidak bisa diubah input (mencegah SQL injection). Validasi input tetap diperlukan untuk aturan bisnis/tipe data.

## 4. GitHub Actions
URL workflow run:
- (belum ada — belum di-push ke GitHub; isi setelah push)

Status dan langkah yang diperiksa:
- Workflow `.github/workflows/security.yml` ("Security & Tests") memicu pada `push` dan `pull_request`.
- Langkah: checkout (`actions/checkout@v4`), setup Bun (`oven-sh/setup-bun@v2`), `bun install`, `bun test`, `bun audit`. Perintah test dan audit sudah ada.
- Status lokal: `bun test` lulus, `bun audit` tidak menemukan kerentanan. Run GitHub Actions belum bisa dibuktikan dari workspace ini.

Bukti perbaikan jika pernah gagal:
- Belum ada run. Jika audit gagal karena registry tak terjangkau, catat sebagai "pemeriksaan gagal/tidak dapat dilakukan" (bukan bukti aman), lalu jalankan ulang saat jaringan/registry normal.

## 5. Penggunaan bantuan AI (jika ada)
Alat:
- opencode (model opencode/big-pickle)

Pertanyaan/perintah yang diberikan:
- "tolong kerjakan @LAPORAN_MAHASISWA.md, cek @PANDUAN_PRAKTIK.md terlebihdahulu" dan "isi aja @LAPORAN_MAHASISWA.md nya ubah karena belum terubah"

Bagian yang digunakan:
- Membantu membaca file proyek, menjalankan `bun test`/`bun audit`, memperbaiki XSS (`innerHTML` -> `textContent`), dan merangkum bukti ke laporan.

Cara saya memverifikasi:
- Menjalankan `bun test` dan `bun audit` sendiri; memeriksa isi file (`.gitignore`, `.env.example`, `compose.yaml`, `demo-credentials.txt`, workflow); memeriksa diff perubahan kode.

## Kesimpulan
Apa batasan audit dependency dan pengujian otomatis?
- Audit dependency hanya mendeteksi kerentanan yang sudah tercatat pada versi yang dipakai; tidak mendeteksi bug logika, salah konfigurasi, rahasia bocor, atau zero-day. Pengujian otomatis hanya mencakup kasus yang ditulis; test lulus/pipeline hijau bukan bukti sistem bebas kerentanan, dan audit bisa gagal karena masalah jaringan/registry (itu masalah pemeriksaan, bukan bukti aman).
