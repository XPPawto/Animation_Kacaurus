# Panduan visual Kacaurus

[Delapan frame kalibrasi](kalibrasi.jpg) memperlihatkan tampilan yang dihasilkan oleh [adegan uji](../assets/uji.json). Baca dari kiri ke kanan, mulai dari baris atas. Jalankan `npm run preview` dari folder skill untuk mengulang pengecekan setelah mengubah model atau shader.

| Frame | Yang diperiksa |
| --- | --- |
| 1 dan 2 | Bayangan kontak di bawah ember, gerak alis dan keterbacaan ekspresi saat malam |
| 3 dan 4 | Kedua telapak mengapit buku, warna kulit dan arah cahaya dalam ruangan |
| 5 dan 6 | Siluet kerudung, pertemuan mantel dengan paket, warna saat hujan |
| 7 dan 8 | Pemisahan figur depan dan belakang, pose duduk, kertas di atas meja |

## Bentuk dan akting

Tinggi sekitar 2,6–2,9 kepala sampai puncak rambut. Lebar wajah mirip lebar badan. Garis pipi melandai ke dagu lebar. Rambut berupa satu massa kotak menonjol dengan dua atau tiga jambul pendek. Kerudung menyatu di tepi bahu dan melebar di bawah. Jaga geometri tepi kain agar dagu dan telinga tidak menembus saat kepala miring. Gunakan tekstur motif lokal secukupnya pada pakaian, kain, meja atau ubin. Pertahankan bidang besar yang bersih di torso.

Jarak pusat mata kira-kira sepertiga lebar muka. Oval cokelat nyaris hitam, kilau putih besar atas dan kecil bawah di sisi berlawanan. Tatapan datar memakai kelopak lurus yang memotong bagian atas mata. Bentuk mulut kecil untuk respons biasa. Gigi dan bentuk terbuka lebar hanya saat tertawa atau terkejut. Variasikan jarak alis, kemiringan kepala, rona pipi, kerut dahi, kacamata atau kumis. Hindari detail hidung realis.

Tempatkan bahu, siku, kepalan, paha, lutut dan kedua telapak sebagai bagian terpisah. Beri kepalan siluet poligonal sedikit gepeng. Tangan bisa bertemu di perut, merapat pada paket, atau menunjuk dengan lengan, tanpa jari detail. Gerakkan mata lebih dulu, kepala menyusul, lalu badan bila betul-betul perlu. Titik awal penyutradaraan yang berguna ialah kedip 3–4 frame, perubahan pandangan 5–9 frame, angguk 8–15 frame dan langkah kecil 0,4–0,6 detik. Cocokkan ke aksi dan suara. Buat reaksi tokoh pendamping berselang.

Untuk jaket, kaus dan kemeja, pilih siluet `cut` dari `flat`, `wave`, `swept`, `messy`, `crop`, `cap`, `band`, `high` atau `round`. Bandingkan satu pose depan dan satu pose tiga perempat. Pada jaket, kaus dan kemeja, uji `sweat` dan `pale` per tokoh. Amati perubahan pipi, kepalan dan lipatan siku ketika membawa benda.

## Kedalaman kota

Baca [galeri kota](kota.jpg) dari kiri ke kanan. Sudut 1–2 memperlihatkan persimpangan, atap genteng dan latar gedung. Sudut 3–4 menunjukkan perbedaan warna lampu malam dan langit setelah hujan. Sudut 5–6 menguji siluet dua pemain serta jarak dari warung ke menara. Sudut 7–8 mendekati nomor rumah, ubin teras, toples dan bangku. Jalankan `npm run kota` untuk membandingkan hasil saat mengubah set.

Gunakan tepi atap dan kabel sebagai garis menuju titik hilang. Pilih satu penanda tiap blok agar penonton bisa mengikuti arah perjalanan. Sisakan bidang tenang di sekitar mata. Jaga tekstur plester, seng dan aspal tetap halus saat kamera mendekat. Periksa pantulan dengan kamera bergerak, terutama saat sepatu menyentuh jalan.

## Pencahayaan dan warna

Interpretasi ulang manual dari video terkompresi. Nilai di sini adalah sasaran kerja, sedangkan parameter produksi asli tidak tersedia. Di look.js hitung material dalam RGB tampilan. Gunakan bidang terang, bidang teduh, transisi sempit dan satu aksen pantulan hangat, terutama di rambut samping, bahu, lipatan baju dan telapak. Kontur tipis mengikuti perubahan kedalaman. Hindari kontur komik tebal. Cahaya di tepi menyatu dengan latar. Terapkan bayangan kontak lokal dan kabut untuk kedalaman. Jaga kontras di mata, jangan memberi gloss ke seluruh kulit.

| Kondisi | Ukuran sampel terang | Arah warna |
|---|---|---|
| Rumah biasa | 83 / 169 / 206 | Mint pucat #ACC4B3, keramik krem, kayu madu, televisi keunguan. |
| Padam | 83 / 146 / 183 | Abu biru, wajah lebih gelap, lampu kecil memberi fokus kuning. |
| Teras hujan | 54 / 129 / 193 | Langit #9DAABA, jarak berkabut, jas #F38335, paket biru hitam. |
| Siang | 73 / 136 / 193 | Bayangan pendek, krem, atap terakota, hijau daun dan aksen baju kuning. |
| Malam | 67 / 128 / 175 | Langit indigo #353D6D, jalan abu ungu, lampu persik, mata hidup. |
| Lampu rumah | 53 / 154 / 179 | Dinding zaitun muda, wajah dan tepi baju keemasan. |

Tiga angka adalah persentil 10, 50 dan 90 dari 0,2126 R + 0,7152 G + 0,0722 B pada skala 0–255. Sampel di bagian tengah gambar tiap 8 frame. Perubahan kostum dan komposisi ikut mengubah angka. Gunakan sebagai pembanding, jangan menyamakan histogram secara paksa.

## Kamera, potongan dan suara

Untuk percakapan santai, mulai dari potongan sekitar 2,5–4 detik. Sesuaikan panjangnya dengan ucapan dan jeda lawan bicara. Jangan mengganti kamera hanya karena frasa teks berganti.

- Umumnya kamera statis. Mulai dari kegiatan tangan atau kejadian yang menimbulkan pertanyaan. Gunakan sudut setinggi dada atau mata, sedikit menunduk untuk menunjukkan telapak, sesekali dari belakang bahu. Sisipkan surat, jam, atap atau permukaan air saat benda menjadi bukti. Sisakan benda di tempat semula ketika kembali ke gambar lebar.
- Tata gerak dalam kedalaman. Tempatkan satu bahu di pinggir depan, lawan bicara fokus di tengah, lalu pintu, jam atau jendela di belakang. Jangan membuat dua kepala di kedalaman berbeda saling menutupi. Pertahankan kiri dan kanan lawan bicara. Ambil sudut tinggi saat perlu memperlihatkan banyak orang.
- Teks utama rata tengah di sekitar 70% tinggi. Tinggi huruf sekitar 3–4% layar, tebal dan ramping dengan bayangan. Gunakan kelompok 1–4 kata. Judul pendek boleh dua baris di sepertiga atas dengan aksen kuning. Narator putih tanpa label. Saat dialog, beri nama kecil gelap pada kotak warna pembicara di atas teks senada dengan tepi gelap. Jangan gunakan efek memantul tiap kata. Jika ada terjemahan yang diminta, gunakan lapis kecil terpisah.
- Suara narator dominan. Gerakkan mulut hanya untuk suara tokoh yang sedang tampak. Sisakan ruang bagi bunyi kejadian, misalnya air mengetuk lantai sesaat sebelum tokoh melihat ke bawah. Sinkronkan bunyi kontak di frame sentuh. Pertahankan ambience saat kamera pindah di tempat sama. Gunakan audio pengguna atau efek baru sesuai kebutuhan.
