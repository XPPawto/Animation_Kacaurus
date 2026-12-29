---
name: kacaurus
description: "Buat atau revisi animasi 3D vertikal gaya Kacaurus untuk cerita Indonesia. Tokoh bertubuh pendek dan kepala balok membulat, wajah ekspresif, cel shading lembut, cahaya tepi tipis, latar rumah, gang atau kota bertingkat, dialog berlabel warna. Gunakan saat diminta gaya Kacaurus atau animasi dengan ciri ini."
---

# Kacaurus

Ikuti lingkup permintaan. Untuk pengembangan gaya, uji dengan frame diam. Untuk produksi, buat adegan berdasarkan naskah dan audio yang diberikan. Pertahankan pilihan format dan batas ukuran pengguna.

## Kenali tampilannya

Buka [delapan frame kalibrasi](references/kalibrasi.jpg) sebelum merancang pemain atau cahaya. Baca [catatan visual](references/gaya.md) untuk proporsi, palet warna, tempo dan arah gerak. Jika pengguna memberi video acuan, bandingkan dengan frame uji. Buat model, nama, latar, dialog dan adegan sesuai proyek. Tinggalkan watermark, logo, identitas akun, audio contoh dan kartu platform dari hasil render.

- Bangun tokoh 3D pendek, kira-kira 2,7 kepala termasuk rambut. Beri bidang muka lebar, rahang bersegi yang melembut, lengan beruas tebal, kepalan dan sepatu membulat. Dua kilau kecil pada mata oval gelap, pipi hangat, mulut mungil. Gunakan alis dan kelopak untuk mengubah suasana.
- Pakai bidang warna matte, perubahan nilai terang yang ringkas dan tepian hangat setipis garis. Jaga kulit berwarna saat langit abu atau malam. Perlihatkan lantai, kaki, dan bayangan saat berjalan. Beri latar penanda lokal yang relevan.
- Tentukan satu aksi utama tiap potongan. Kenalkan ruang, potong ke bukti atau benda, lalu beri waktu untuk tatapan lawan bicara. Biarkan kamera tenang. Sisakan jeda ketika ekspresi sudah menyampaikan lelucon.
- Narasi memakai huruf kapital putih. Dialog memakai warna khas pembicara, nama kecil di atasnya. Buat frasa pendek sinkron. Jaga tangan, wajah dan objek penting dari teks.

## Bangun ruang luar

Lihat [delapan sudut kota](references/kota.jpg) dan [set kamera](examples/kota.json) sebelum membuat eksterior. Pilih `set: "kota"` untuk kota atau `"gang"` untuk jalan yang sama. Tentukan `light` secara eksplisit. Mulai dengan satu sudut lebar yang memperlihatkan letak tokoh terhadap rumah, persimpangan, dan bangunan jauh. Susun percakapan berikutnya dengan dua atau tiga lapis kedalaman yang tetap terbaca di layar ponsel.

- Kunci `seed` kota dan posisi motor selama satu rangkaian adegan. Pertahankan warna rumah, arah jalan, dan posisi warung saat membalik kamera. `seed` aktor hanya mengubah fase gerak.
- Periksa sudut rendah dan tinggi dengan `dof` kecil dahulu. Geser kamera jika menara, kabel, papan, atau pohon tampak tumbuh dari kepala. Utamakan ukuran wajah dan telapak kaki saat kembali ke dialog.
- Gunakan pantulan di jalan yang basah, pijar untuk lampu, dan hamburan cahaya secukupnya. Cek arah bayangan, bentuk rambut dan dua kilau mata di area terang maupun teduh. Simpan rona kulit ketika mengganti suasana. Panduan mesin menjelaskan batas dan biaya setiap efek.

## Jalankan

Baca [panduan mesin](references/mesin.md) untuk format JSON, pose, properti, lip sync, pencahayaan dan render. Mesin Three.js memakai [shader](assets/look.js), [rig](assets/puppet.js), [set](assets/sets.js) dan [pengatur adegan](assets/stage.js). [Uji statis](assets/uji.json) berisi delapan komposisi terpisah untuk mengecek pemasangan. Buat berkas adegan baru di folder kerja proyek. Salin modul ke proyek bila perlu memperluas kostum atau lokasi. Pertahankan salinan skill induk.

Pastikan dependensi sudah terpasang sesuai [README](README.md). Lihat [contoh dua potongan](examples/sapa.json) untuk gerak jalan dan dialog. Jalankan pemeriksaan dari direktori proyek agar folder keluaran berada bersama berkas proyek.

- Claude Code (`/kacaurus`) menggunakan folder skill `${CLAUDE_SKILL_DIR}`. Gunakan lokasi yang disisipkan Claude Code sebagai nilai `$K`, termasuk saat skill dipasang khusus untuk satu proyek.
- Codex (`$kacaurus`) menggunakan folder tempat `SKILL.md` ini dimuat. Lokasi pengguna yang umum adalah `~/.agents/skills/kacaurus`.

Contoh PowerShell setelah menetapkan `$K` ke folder skill yang aktif.

```powershell
node "$K/scripts/build.cjs" "$K/assets/uji.json" --snap 0.32,1.32,2.32,3.32,4.32,5.32,6.32,7.32 --width 576 --out ./cek
node "$K/scripts/build.cjs" "$K/examples/kota.json" --snap 0.3,1.3,2.3,3.3,4.3,5.3,6.3,7.3 --width 576 --out ./cek-kota
```

## Sebelum menyerahkan produksi

1. Tetapkan denah, ID pemain, arah tatap, tangan pembawa, lokasi benda dan pakaian sebelum menyusun potongan. Sesuaikan blocking dengan naskah. Bila ada VO, petakan awal, akhir, jeda, pembicara dan bunyi utama. Pertahankan ucapan utuh.
2. Periksa pose sebelum kontak, saat kontak, sesudah lepas, dan dua sisi setiap cut. Periksa layar ponsel untuk wajah terpotong, gelas menembus telapak, kaki meluncur, benda pop-in, siluet berimpit serta teks yang menutup petunjuk. Sesuaikan kunci gerak, cahaya atau lensa sebelum render penuh.
3. Render video hanya bila diminta. Periksa frame awal, tengah, akhir dan setiap pergantian, dekode penuh dengan FFmpeg, cek durasi audio, resolusi, fps, frame dan ukuran dengan ffprobe. Laporkan keterbatasan visual yang masih terlihat.
