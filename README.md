# TaskFlow • Praktikum Pemrograman Web 14

**Yohanes Risky Putra Helben Mbira · 42530014**  
S1 Teknologi Informasi · Universitas Pendidikan Nasional  
GitHub [riskyhelben03-hash](https://github.com/riskyhelben03-hash)

Aplikasi pengelolaan tugas kuliah dengan Express, MySQL, JavaScript dan Fetch API. Pengguna bisa menambah, mengubah, mencentang, mencari, menyaring dan menghapus tugas tanpa memuat ulang halaman. Statistik menghitung semua tugas, termasuk saat filter aktif.

## Menjalankan di laptop

1. Ekstrak ZIP dan buka folder yang berisi package.json dengan VS Code. Gunakan Node.js 20+ dan MySQL Server aktif.
2. Jika tabel db_todo_lab14.tasks sudah tersedia di DBeaver, lewati impor dan lanjut ke langkah 3. Untuk instalasi baru, di DBeaver atau Workbench, buka koneksi MySQL. Buka database.sql dan jalankan seluruh script. Cek dengan SELECT * FROM db_todo_lab14.tasks; Tabel kosong akan diisi tiga contoh.
3. Salin .env.example menjadi .env di folder utama. Di Terminal Mac gunakan `cp .env.example .env`. Di PowerShell gunakan `Copy-Item .env.example .env`. Di Finder, tekan Command + Shift + titik jika file tersebut tersembunyi.
4. Sesuaikan DB_USER, DB_PASSWORD dan DB_PORT di .env dengan koneksi MySQL. Gunakan tanda petik untuk password yang mengandung #. Jangan mengunggah .env.
5. Di terminal folder proyek jalankan `npm ci`, kemudian `npm run dev`. Biarkan terminal menyala.
6. Buka http://localhost:3000/api/tasks untuk memeriksa JSON, lalu http://localhost:3000 untuk membuka aplikasi. Gunakan server Express tanpa Live Server. Jika port terpakai, ubah PORT di .env dan sesuaikan URL. Mulai ulang server setiap mengubah .env.

## Kontrak API

| Method | URL | Hasil |
| --- | --- | --- |
| GET | /api/tasks?q=&status=all | Daftar dan summary, 200. Status dapat berupa all, active atau done |
| GET | /api/tasks/:id | Detail satu tugas, 200 |
| POST | /api/tasks | Tugas baru, 201 |
| PUT | /api/tasks/:id | Perubahan sebagian atau lengkap, 200 |
| DELETE | /api/tasks/:id | ID tugas terhapus, 200 |

Gunakan Content-Type application/json untuk POST dan PUT. Contoh isi POST berikut.

```json
{"title":"Laporan jaringan","category":"Praktikum","priority":"Tinggi","due_date":"2026-12-23","is_done":false}
```

PUT menerima satu atau beberapa kolom, misalnya `{"is_done":true}`. Respons memuat sukses, pesan, dan data. Kesalahan input menghasilkan 400, ID yang tidak ditemukan 404, dan kesalahan server 500.

## Lab Challenge

Overdue Highlight membandingkan tanggal lokal dengan tenggat format YYYY-MM-DD. Hanya tugas aktif dengan tenggat sebelum hari ini yang mendapat sorotan dan label Terlambat. Uji dengan memilih kemarin, lalu centang selesai. Coba juga tanggal hari ini dan tenggat kosong.

## Alur belajar dan dokumentasi

Baca PANDUAN-SS.md untuk daftar bukti. ZIP ini berisi kode awal lengkap tanpa riwayat Git. Kerjakan dan dokumentasikan perubahan sendiri sesuai modul individu. Uji bertahap dan lakukan minimal lima commit nyata saat mengembangkan proyek. Contoh urutan fokus commit berikut.

1. chore(init) untuk konfigurasi lokal, instalasi dan skema.
2. feat(api) untuk validasi dan pengujian endpoint.
3. feat(ui) untuk penyesuaian tampilan dan responsivitas.
4. feat(fetch) untuk integrasi aksi dan kondisi tampilan.
5. feat(challenge) untuk penanda terlambat serta dokumentasi pengujian.

Gunakan repository publik pribadi pemweb-lab14-todo-42530014. Periksa git status sebelum commit. Jangan unggah node_modules atau .env. Lengkapi identitas dan tautan GitHub yang bisa diklik di sampul PDF.
