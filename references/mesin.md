# Mesin Kacaurus

## Lingkungan render

Ikuti [petunjuk pemasangan](../README.md). Mesin memakai Three.js 0.169 dan Playwright dari `node_modules` di folder skill. Variabel lingkungan `KACA_NODE` dapat menunjuk direktori dependensi lain dan `CHROME` dapat menunjuk berkas aplikasi browser. Renderer memuat modul lokal melalui Playwright. Gunakan folder aset yang kamu percayai. Jalankan contoh PowerShell berikut dari folder proyek. Tentukan `$K` sesuai lokasi pemasangan. Jika sudah mengikuti petunjuk di README, variabel ini sudah terisi di terminal yang sama.

```powershell
# Jika $K belum terisi, hilangkan tanda # pada satu baris sesuai pemasangan.
# $K = Join-Path $HOME '.claude/skills/kacaurus'    # Claude Code
# $K = Join-Path $HOME '.agents/skills/kacaurus'    # Codex
# $K = Join-Path $PWD '.claude/skills/kacaurus'     # Claude Code di root proyek
node "$K/scripts/build.cjs" ./adegan.json --snap 0,0.4,1.6,2.9 --out ./cek --width 576
```

Pakai satu berkas JSON UTF-8. Contoh pengaturan satu pengambilan gambar untuk memeriksa langkah dan respons.

```json
{
  "cast": {
    "t": {"type":"kaus","name":"TIO","color":"#ffd432","seed":0.37},
    "n": {"type":"kerudung","name":"NITA","color":"#c59ae8","scarf":"#8aa990","seed":1.09}
  },
  "shots": [{
    "duration":3.1, "set":"gang", "light":"siang",
    "camera":{"from":[0.12,2.8,7.4],"to":[0,1.74,0],"fov":43},
    "actors":[
      {"id":"t","x":-0.85,"z":-1.22,"yaw":7,"prop":"buku","walk":[0.08,1.6,3,0.42],
       "keys":[{"t":1.35,"look":0},{"t":1.7,"look":29,"nod":7},{"t":2.12,"nod":0}]},
      {"id":"n","x":0.83,"yaw":-31,"action":"rapat","keys":[{"t":2.15,"mood":"ragu"}]}
    ],
    "caps":[{"s":0.1,"e":1.33,"text":"TIO DATANG"},
            {"s":1.75,"e":2.38,"who":"t","text":"INI, KAK"},
            {"s":2.51,"e":3,"who":"n","text":"BUKU?"}]
  }]
}
```

## Ruang dan waktu

- Urutan shots membentuk garis waktu. Gunakan detik absolut untuk `--snap` dan `caps` di tingkat teratas. Waktu `keys` dan `caps` dalam setiap shot dihitung dari awal shot tersebut. Batas akhir eksklusif. Durasi adalah detik positif. Kamera menghadap dari from ke to. Y ke atas, +Z ke arah kamera frontal. Pemain pada [0,0,0] menghadap +Z, tinggi sekitar 3,35. Rotasi dalam derajat, yaw positif menghadap kanan layar pada kamera frontal. Lebar dua pemain rapat memerlukan kira-kira 3,4 satuan. Untuk FOV vertikal 43°, lebar bingkai sekitar 0,44 kali jarak kamera. Cek pemain terdekat dahulu. Nama properti JSON peka huruf besar dan kecil.
- `camera` memakai from, to, fov dan focus opsional dalam satuan jarak lensa ke subjek. `keys` berurutan menaik, format `[{"t":0.8,"look":18},{"t":1.1,"look":0}]`. Angka dan vektor diinterpolasi halus dari nilai awal. Inisialisasi vektor yang digerakkan, misalnya left, di luar keys. Nilai teks berubah tepat di kunci. Untuk gerakan halus antara pose gunakan kunci tangan dan tubuh. Gunakan pergantian action pada cut atau saat tangan tersembunyi.
- Setiap entri `actors` memakai id unik dari cast. Nilai actor menimpa cast. Pilihan `type` adalah jaket, kaus, bapak, kerudung, nenek, hujan. Variasikan top, bottom, skin, hair, accent, scarf bila memakai kerudung, shoe, glasses, mustache, color, scale dan seed. Pertahankan ID, warna kulit dan seed saat berganti kostum. Seed menggeser waktu kedip. Untuk ganti desain rambut, motif dan potongan baju, ubah `head` dan `trunk` di salinan `puppet.js` atau `legacy.js` sesuai rig.
- X, y, z, yaw, look (putar kepala relatif), gaze (geser pupil −1 sampai 1), tilt (miring), nod (positif menunduk), lean (bungkuk) ditulis huruf kecil. Gunakan mood netral, senyum, kaget, sedih, kesal, ragu, tutup, diam atau datar. Action idle, rapat, jelas, angkat, pikir, duduk. Left dan right adalah posisi pusat kepalan dalam koordinat badan lokal, sisi layar bila hadap depan. Bahu pada [±0.423,1.962,0]. Jaga jarak bahu ke kepalan sekitar 0,55–0,94. Pertahankan pose pembicara beberapa frame setelah suara selesai.
- `walk` `[awal,akhir,jumlah,panjang]` berjalan lurus. Jumlah adalah banyaknya panjang langkah utuh, jarak dunia = jumlah × panjang × scale. Awal dan akhir punya setengah ayunan. Mulai dari 0,40–0,48 satuan per langkah. Ubah tempo lewat durasi. Jangan kunci x, z, yaw sekaligus dengan walk. Untuk belokan, buat fase putar di kaki yang menapak atau potong di antara gerak. Tokoh perlu diuji terhadap furnitur dan tokoh lain. Mesin tidak memecahkan tabrakan otomatis.
- Pada rig `kaus`, pilih `cut` dari `flat`, `crop`, `wave`, `swept`, `round`, `high`, `messy`, `band` atau `cap`. `trim` memberi warna aksen. Contoh variasi adalah `{"type":"kaus","cut":"cap","trim":"#397761","top":"#ffdf97","glasses":false,"stripe":true}`. Pilihan `run` mengatur lari secara eksplisit. Tanpa nilai itu, waktu di bawah 0,277 detik per langkah memicu lari. Default panjang langkah 0,46.
- Gunakan `handWorld` untuk menjaga kepalan di koordinat dunia. Contoh `[null,[0.32,1.52,1.12]]` membebaskan tangan kiri dan menetapkan posisi kepalan kanan. Pastikan jarak ke bahu masih wajar. `lift` dan `pitch` pada rig `kaus` mengangkat dan memutar seluruh tubuh.

## Ruang, benda dan warna

Nilai `set` bisa berupa `rumah`, `gang`, `kota` atau `polos`. Pilih light rumah, lampu, redup, siang, malam, hujan. Hujan juga menyalakan rintik layar, beri rain false pada interior. Gunakan grade pada shot untuk mengatur sun arah tiga angka, gain dan fill pengali warna terang dan teduh, lines ketebalan visual kontur, dof kekuatan defokus, aa skala supersampling default 1,25. `sunZ` menggeser pusat area bayangan ke arah Z. `samples` pada shot menerima nilai 1 sampai 5 untuk mengambil beberapa sampel waktu per frame agar gerak cepat lebih halus. Mulai di nilai bawaan. Pastikan mata tetap terbaca di bagian teduh. Lihat variabel climates dan fragmentShader dalam look.js.

`props` adalah daftar objek dengan kind, at [x,y,z], yaw dan scale. Ember, meja dan kursi bertumpu di lantai, catatan berisi lines teks dan terbaring di bidang XZ. Gunakan nama kind huruf kecil. Tinggi meja 1,367. Letakkan kertas sekitar 1,37. Kursi untuk action duduk berada sedikit di belakang panggul. Catatan bisa diberi yaw 180 agar terbaca dari sisi sebaliknya. Benda mendukung keys untuk at dan yaw. Pasang prop berupa buku atau paket pada actor, atur propColor dan carry [x,y,z] untuk mengunci dua tangan ke objek. Jangan tambahkan duplikat di props. Untuk melepas atau menyerahkan, samakan koordinat dunia pada frame pergantian pemilik. Bila butuh gerak khusus, salin assets dan perluas fungsi prop, stage dan pose. Untuk karakter duduk dengan rok panjang atau jas hujan, buat varian kain terlipat atau komponasikan pinggang ke atas.

## Kota dan cahaya

`kota` dan `gang` memuat kawasan yang sama. Rumah di tepi jalan, genteng, kabel, pohon, motor, dan dua warung berada di [desa.js](../assets/desa.js) dan [kota.js](../assets/kota.js). Lihat [contoh 8 sudut](../examples/kota.json). Contoh minimal ini memakai kamera yang perlahan mendekat setelah hujan.

```json
{
  "set": "kota",
  "seed": 20262,
  "light": "malam",
  "grade": { "reflections": 0.72, "bloom": 0.65, "volume": 0.9, "dof": 0.12 },
  "shots": [{
    "duration": 3,
    "camera": {
      "from": [0.5, 3.19, 9.46], "to": [-0.36, 2.96, -2], "fov": 57,
      "keys": [{ "t": 3, "from": [0.02, 2.9, 8.34] }]
    },
    "actors": [{ "id": "n", "type": "jaket", "x": -0.6, "yaw": 17, "cut": "wave" }]
  }]
}
```

Atur `seed`, `parked` dan `grade` di tingkat adegan atau per shot. Nilai per shot didahulukan. Seed kota berupa bilangan bulat 0–4294967295, nilai awal 20262. Seed aktor boleh pecahan. `parked: false` menyembunyikan kedua motor parkir. Log setiap PNG menampilkan jumlah komponen instans, kelompok geometri dan tanda tata letak `layout` dari transformasi instans. Perubahan bahan menyala dapat menambah kelompok tanpa memindah bangunan.

| Parameter dalam `grade` | Rentang dan penggunaan |
| --- | --- |
| `reflections` | 0–1. Bawaan 0,65 saat hujan di jalan dan 0 saat kering. Untuk gerimis yang sudah reda gunakan `rain: false` di shot. Kamera kedua dicerminkan terhadap Y = 0, lalu diproyeksikan ke permukaan jalan. |
| `mirrorScale` | 0,25–1. Resolusi pantulan relatif terhadap lebar dan tinggi hasil. Mulai dari 0,55. Turunkan ke 0,35 saat mencoba blocking. |
| `bloom` | 0–2. Bawaan 0,67 malam, 0,32 hujan, 0,29 lainnya. Masker emisi memeriksa kedalaman sebelum pengaburan dua arah. Lampu dekat dan jam memakai pijar, jendela instans jauh memakai warna emisi saja. |
| `volume` | 0–2. Pencahayaan volumetrik mengambil 20 sampel sepanjang sinar kamera sampai 26 satuan. Siang menggunakan bayangan matahari, malam menggunakan empat kerucut lampu jalan. Mulai dari 0,52 siang dan 0,93 malam di jalan. |
| `gradeStrength` | 0–1. Atur kekuatan koreksi warna akhir. 0 mempertahankan pencahayaan dasar, 1 menerapkan seluruh koreksi. |
| `fog` | 0–1. Kepadatan atmosfer mulai jarak 7. Di jalan gunakan sekitar 0,0087 siang, 0,008 malam, 0,017 hujan. |

Pemain paling aman berada di tengah gang, sekitar X ±3, Z ±14. Atur lintasan agar menghindari objek karena mesin tidak menghitung tabrakan otomatis. Model jauh lebih sederhana. Kamera udara ditujukan untuk memandang keluar dari blok pusat. Jangkauan kamera 275 satuan. Bidang pantul mengikuti permukaan jalan utama yang datar. Trotoar, kaca jendela dan lereng tidak memiliki kamera cermin terpisah. Untuk uji gerak cepat, gunakan lebar 270 dan matikan `reflections`, `bloom`, serta `volume`. Pulihkan efek sebelum menyetujui gambar akhir.

## Dialog

`caps` diisi berurutan tanpa tumpang tindih, dengan s, e, text, dan who untuk ucapan. Tanpa who tampil sebagai narasi. Pilih color, y (fraksi tinggi), label, title (baris atas) jika perlu. Label false menyembunyikan nama. Jika pembicara di luar kamera tetap sertakan di cast. Suara tidak dianalisis otomatis. Untuk lip sync akhir, tentukan phonemes per frasa dengan pasangan waktu relatif dan bentuk `[[0,""],[0.06,"a"],[0.16,"i"],[0.25,"o"],[0.34,""]]`. Kosong mengembalikan ekspresi istirahat. Default adalah gerak mulut perkiraan. Pakai lips false untuk reaksi diam. Pecah kalimat panjang dan beri ruang untuk hening.

## Ekspor bila diminta

```powershell
Copy-Item -Recurse -LiteralPath "$K/assets" -Destination ./model-lokal
node "$K/scripts/build.cjs" ./adegan.json --assets ./model-lokal --movie ./hasil.mp4 --audio ./mix.wav --width 720
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,r_frame_rate:format=size,duration -of json ./hasil.mp4
ffmpeg -v error -xerror -i ./hasil.mp4 -f null -
```

Target harus baru. Opsi --assets hanya diperlukan saat mengubah modul. Tanpa --audio hasil senyap. Siapkan mix terpisah sesuai durasi gambar. Jika durasi berbeda, utamakan dialog utuh, beri ruang untuk reaksi atau efek dan sesuaikan shot. Bawaan 30 fps, 9∶16, lebar kelipatan 18. Ukuran akhir tergantung durasi dan detail. Untuk proyek panjang, tes seek beberapa frame sebelum memulai render berurutan. Uji potongan terpisah bila adegan rumit.
