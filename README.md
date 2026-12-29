<h1 align="center">Kacaurus</h1>

<p align="center">
  <strong>Animasi 3D vertikal berlatar Indonesia untuk Codex dan Claude Code.</strong><br>
  Karakter ekspresif, warna hangat, dan dialog singkat untuk layar ponsel.
</p>

<p align="center">
  <a href="#pasang-skill">Pasang skill</a> ·
  <a href="#adegan-pertama">Coba demo</a> ·
  <a href="#jelajahi-kota">Jelajahi kota</a> ·
  <a href="#contoh-prompt">Contoh prompt</a> ·
  <a href="references/mesin.md">Panduan mesin</a>
</p>

![Delapan hasil render Kacaurus, dari ekspresi di ruang tamu sampai tokoh membawa paket di tengah hujan](references/kalibrasi.jpg)

<p align="center"><sub>Delapan frame dari <a href="assets/uji.json">adegan kalibrasi</a> · Three.js · WebGL · 9:16 · 30 fps</sub></p>

## Adegan pertama

<picture>
  <source type="image/webp" srcset="references/sapa.webp">
  <img align="right" width="198" height="352" alt="Rio datang membawa buku. Nino menatapnya lalu menjawab bahwa hari ini Minggu." src="references/sapa.gif">
</picture>

**“Siap belajar?”** Rio menghampiri Nino sambil membawa buku. Nino melirik buku itu, terdiam sebentar, lalu menjawab, **“Ini hari Minggu.”**

Di [`examples/sapa.json`](examples/sapa.json), adegan 4,4 detik ini dibangun dari dua pengambilan gambar. Kamu bisa mengubah jeda komedinya dengan menggeser waktu respons Nino pada `caps` di pengambilan kedua.

Setelah [memasang skill](#pasang-skill), jalankan dari folder Kacaurus.

```sh
npm run preview
npm run demo
```

- `preview` membuat delapan PNG di `out/preview/`.
- `demo` membuat video senyap di `out/sapa.mp4` dengan ukuran 720 × 1280 piksel.

Pratinjau ini menampilkan seluruh **132 frame pada 30 fps**. Buka [WebP](references/sapa.webp) atau [GIF](references/sapa.gif) untuk melihatnya secara terpisah.

<br clear="right">

## Jelajahi kota

![Gang menuju simpang, pandangan atas atap genteng, dua tokoh di jalan basah pada malam dan siang mendung, percakapan, deretan ruko, teras dan warung](references/kota.jpg)

Coba ikuti jalan dari teras nomor 13 ke warung di ujung gang. Di seberang persimpangan ada deretan ruko dan menara jam. Ketika kamera naik, atap rumah, tangki air, pohon dan gedung di kejauhan tetap berada di tempat yang sama.

Jalankan `npm run kota` untuk merender delapan sudut dari [contoh kota](examples/kota.json) ke `out/kota/`. Semua sudut memakai denah yang sama. Ubah `seed` di tingkat adegan untuk menyusun kawasan lain. Adegan lama yang memakai `gang` juga mendapatkan lingkungan ini.

| Yang ingin dilihat | Tempat mencobanya |
| --- | --- |
| Bangunan, pohon, jendela dan genteng yang berulang | [Instancing per blok](assets/kota.js) mengelompokkan komponen berdasarkan bentuk dan bahan. Bandingkan sudut 1 dan 2. |
| Cahaya di jalan basah | Di sudut 3 dan 4, ubah `grade.reflections` menjadi `0` lalu `1`. Kamera cermin mengikuti pemain dan gerakan kamera utama. |
| Lampu saat malam | Atur `grade.bloom` untuk pijar dan `grade.volume` untuk berkas cahaya. Lihat [efek kamera](assets/optics.js). |
| Tekstur permukaan | [Material PBR prosedural](assets/materials.js) memberi variasi warna, kekasaran, dan normal pada plester, genteng, logam dan jalan sambil mempertahankan warna kartun. |
| Ekspresi dan siluet | Ubah `cut` menjadi `wave`, `crop` atau `swept` pada karakter berjaket. Cek bentuk rahang, sorot mata dan kepalan saat kamera mendekat. |

Lihat [pengaturan kota dan cahaya](references/mesin.md#kota-dan-cahaya) untuk pilihan kamera, batas efek dan cara meringankan render.

## Pasang skill

Siapkan **Git**, **Node.js 20+** dengan npm, serta **Google Chrome** atau Chromium dari Playwright. Ekspor video memerlukan **FFmpeg** dengan `libx264`. Untuk menyertakan audio, sediakan juga **FFprobe** di PATH.

Pilih folder sesuai aplikasi yang kamu gunakan. Kedua aplikasi membaca [SKILL.md](SKILL.md) dan menjalankan renderer yang sama.

| Aplikasi | Folder untuk semua proyek | Cara memanggil |
| --- | --- | --- |
| Claude Code | `~/.claude/skills/kacaurus/` | `/kacaurus` |
| Codex | `~/.agents/skills/kacaurus/` | `$kacaurus` |

### Claude Code

**Windows · PowerShell**

```powershell
$K = Join-Path $HOME '.claude/skills/kacaurus'
git clone https://github.com/XPPawto/Animation_Kacaurus.git "$K"
npm --prefix "$K" ci
```

**macOS / Linux · Terminal**

```sh
K="$HOME/.claude/skills/kacaurus"
git clone https://github.com/XPPawto/Animation_Kacaurus.git "$K"
npm --prefix "$K" ci
```

Buka Claude Code di folder proyek, lalu ketik `/kacaurus` untuk mencari skill di menu perintah. Untuk memasangnya hanya di satu proyek, gunakan `.claude/skills/kacaurus/` di dalam proyek tersebut. Pastikan `SKILL.md` berada tepat di dalam folder `kacaurus`. Lihat [panduan skill Claude Code](https://code.claude.com/docs/en/skills).

> Diuji di Windows dengan Claude Code 2.1.341. Perintah `/kacaurus` terdeteksi pada pemasangan pribadi dan pemasangan khusus proyek. Renderer diuji secara terpisah dengan `npm test`.

### Codex

**Windows · PowerShell**

```powershell
$K = Join-Path $HOME '.agents/skills/kacaurus'
git clone https://github.com/XPPawto/Animation_Kacaurus.git "$K"
npm --prefix "$K" ci
```

**macOS / Linux · Terminal**

```sh
K="$HOME/.agents/skills/kacaurus"
git clone https://github.com/XPPawto/Animation_Kacaurus.git "$K"
npm --prefix "$K" ci
```

Buka sesi Codex baru di folder proyek, lalu ketik `$kacaurus` untuk memilih skill.

### Periksa pemasangan

Masuk ke folder skill dengan `Set-Location -LiteralPath "$K"` di PowerShell atau `cd "$K"` di macOS dan Linux. Jika Chrome belum tersedia, jalankan `npx playwright install chromium`. Jalankan `npm test` untuk memeriksa pemasangan, lalu coba [demo](#adegan-pertama).

Jika folder tujuan sudah berisi salinan Git dari repo ini, periksa perubahan lokal terlebih dahulu. Untuk memperbarui salinan yang bersih, jalankan `git -C "$K" pull --ff-only` lalu `npm --prefix "$K" ci` setelah mengatur `$K` sesuai aplikasi.

## Contoh prompt

Kedua contoh bisa dipakai di kedua aplikasi. Sesuaikan perintah pertama dengan aplikasi yang sedang dibuka.

**Claude Code · Uji karakter dari gambar referensi**

```text
/kacaurus Buat tiga frame uji dari gambar karakter yang kulampirkan.
Pertahankan warna baju, model rambut, dan kacamata saat tokoh
mengantar paket di tengah hujan. Tunjukkan tampak depan, samping,
dan ekspresi bingung saat membaca nomor rumah.
```

**Codex · Produksi dengan narasi sendiri**

```text
$kacaurus Buat animasi vertikal dari naskah dan rekaman narasi yang kulampirkan.
Pertahankan seluruh ucapan. Beri jeda sebelum tokoh menjawab.
Gunakan teks putih untuk narator dan warna berbeda untuk setiap pembicara.
Ekspor MP4 720 × 1280, 30 fps, tanpa logo. Periksa langkah dan sinkronisasi.
```

## Atur adegan sendiri

Satu berkas JSON memuat pemain, kamera, gerakan, properti, dan dialog. Mulailah dari [contoh Rio dan Nino](examples/sapa.json). Salin contoh ke folder proyek, lalu ubah bagian berikut.

| Tujuan | Pengaturan |
| --- | --- |
| Menjaga identitas tokoh | Definisikan `cast` sekali. Gunakan `id` yang sama di setiap `shots[].actors`. |
| Mengubah pakaian | Pilih `kaus`, `jaket`, `bapak`, `kerudung`, `nenek`, atau `hujan`. Atur warna dan aksesori per tokoh. |
| Membuat tokoh berjalan | `"walk": [0, 1.46, 4, 0.4]` menghasilkan empat langkah selama 1,46 detik. |
| Mengatur suasana | Pasangkan set `rumah`, `gang`, `kota`, atau `polos` dengan cahaya `rumah`, `lampu`, `redup`, `siang`, `malam`, atau `hujan`. |
| Mengatur dialog | Isi `caps` dengan waktu mulai, akhir, dan teks. Tambahkan `who` untuk warna, nama, dan gerak mulut. |

### Periksa satu pergantian kamera

```sh
node scripts/build.cjs examples/sapa.json --snap 0.5,2.46,2.5,3.4 --width 360 --out out/cek
```

Waktu `--snap` dihitung sejak awal film. Kamera berpindah pada detik 2,5. Bandingkan dua gambar di sekitar titik itu untuk memeriksa arah tatap dan posisi tangan.

### Ekspor dengan suara

Misalnya, kamu telah menyiapkan `adegan.json` dan `narasi.wav` di folder proyek. Jalankan perintah ini dari folder skill dan sesuaikan jalurnya.

```sh
node scripts/build.cjs proyek/adegan.json --movie out/cerita.mp4 --audio proyek/narasi.wav --width 720
```

Renderer memasukkan rekaman yang sudah disiapkan. Waktu dialog dan bentuk mulut mengikuti data adegan. Untuk sinkronisasi yang presisi, isi `phonemes` per frasa. Gunakan nama keluaran baru setiap ekspor agar versi sebelumnya tetap aman.

<details>
<summary><strong>Jika render terhenti</strong></summary>

| Gejala | Yang bisa diperiksa |
| --- | --- |
| Browser tidak ditemukan | Jalankan `npx playwright install chromium` atau arahkan variabel `CHROME` ke berkas aplikasi browser. |
| Modul Three.js atau Playwright hilang | Jalankan `npm ci` di folder yang memuat `package-lock.json`. Periksa `KACA_NODE` jika memakai dependensi terpisah. |
| Ukuran video ditolak | Gunakan lebar kelipatan 18, minimal 180 piksel. Tinggi dihitung otomatis. |
| Audio terlalu panjang | Sesuaikan durasi pengambilan gambar dengan rekaman dan periksa hasilnya memakai `ffprobe`. |
| Teks terlihat berbeda | Renderer memprioritaskan font Impact lalu beralih ke font lokal yang tersedia. |
| Tangan menembus benda | Periksa pose sebelum dan sesudah kontak. Gunakan `carry` atau `handWorld` untuk mengatur titik sentuh. |

</details>

## Panduan lanjutan

- [Panduan visual](references/gaya.md) membahas proporsi, warna, pencahayaan, dan tempo komedi.
- [Panduan mesin](references/mesin.md) menjelaskan format JSON, koordinat, pose, kamera, dan ekspor.
- [Instruksi skill](SKILL.md) menjelaskan alur kerja Codex dan Claude Code serta pemeriksaan sebelum penyerahan.

Seluruh gambar di halaman ini dirender dari berkas contoh dalam repositori. Model, material, dan latar dibangun melalui kode. Repositori ini merupakan implementasi independen.
