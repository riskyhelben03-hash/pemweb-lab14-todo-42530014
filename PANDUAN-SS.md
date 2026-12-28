# Bukti laporan TaskFlow

Yohanes Risky Putra Helben Mbira · 42530014

Gunakan hasil aplikasi yang kamu jalankan sendiri dengan MySQL. Simpan bukti di luar folder proyek. Hindari menampilkan password atau file .env.

## Bab I

1. **01_Success** — buka halaman utama, tampilkan API terhubung, statistik dan daftar tugas.
2. **02_Empty** — cari zzzz999. Setelah daftar kosong, ambil gambar dan hapus kata pencarian.
3. **03_Offline** — biarkan halaman terbuka. Hentikan server dengan Ctrl+C di terminal, klik filter Aktif tanpa refresh. Ambil gambar saat API terputus dan Coba Lagi terlihat. Jalankan npm run dev lalu klik Coba Lagi dan pilih Semua.
4. **04_Modal** — klik Hapus pada tugas percobaan, ambil gambar sebelum konfirmasi. Klik Batal.
5. **05_GET** — buka Chrome DevTools (Mac Command+Option+I, Windows Ctrl+Shift+I), pilih Network > Fetch/XHR. Muat ulang. Pilih tasks?q=&status=all. Rekam GET 200, query dan Response JSON. Klik Edit untuk bukti tambahan GET /api/tasks/:id, kemudian Batal edit.
6. **06_POST** — buat tugas percobaan dengan tenggat kemarin. Pilih request POST 201, ambil Payload dan Response JSON.
7. **07_PUT** — edit judul lalu simpan. Pilih PUT 200 pada ID tersebut. Ambil Payload dan Response. Centang tugas untuk menguji PUT status juga.
8. **08_DELETE** — hapus tugas percobaan dan konfirmasi. Pilih DELETE 200 pada ID tersebut. Rekam URL dan Response JSON.

Klik kanan kepala kolom Network dan aktifkan Method jika belum tampak. Sesudah setiap perubahan muncul GET otomatis. Pilih baris sesuai method yang dibutuhkan. Di Headers > General pastikan URL, Request Method dan Status Code terbaca. Ambil gambar tambahan per tab jika perlu, misalnya 06a_Headers, 06b_Payload, 06c_Response. GET dan DELETE di proyek ini tidak memiliki body JSON.

## Bab II

9. **09_Challenge** — buat tugas aktif dengan tenggat kemarin. Rekam sorotan merah dan badge Terlambat. Centang selesai lalu dokumentasikan perubahannya. Jelaskan alur form, request, respons dan pembaruan DOM dengan bahasamu sendiri.

## Bab III

Jawab lima pertanyaan evaluasi modul. Tidak ada kewajiban screenshot khusus untuk bab ini.

## Bab IV

10. **10_Commits** — buka repository GitHub pribadi > Commits. Tampilkan nama repository dan sedikitnya lima commit bertahap. Tambahkan kendala, solusi dan kesimpulan sesuai hasil praktik.

## Bukti tambahan untuk rubrik

Dokumentasikan pengujian halaman 17 pada aplikasi lokal. Pastikan teks uji ditampilkan apa adanya, pencarian aman dan aplikasi tetap merespons. Setelah hard refresh (Mac Command+Shift+R atau Windows Ctrl+Shift+R), cocokkan data terbaru dengan SELECT * FROM db_todo_lab14.tasks; di MySQL. Lampirkan bukti ini untuk mendukung hasil pengujian.
