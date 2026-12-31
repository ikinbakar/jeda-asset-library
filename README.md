# jeda-asset-library

Asset Jeda Motion Universal

## Galeri web dan Cloudflare Pages

Galeri membaca `catalog.json` dan memakai model dari repo ini. Tidak ada ketergantungan pada repo Studio. Gunakan **Workers & Pages → Create application → Pages → Import an existing Git repository** dan pilih `ikinbakar/jeda-asset-library`.

| Pengaturan | Nilai |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | `node tools/build.mjs` |
| Build output directory | `dist` |
| Root directory | Biarkan kosong |
| Node.js | 20 atau lebih baru |

Setelah deployment berhasil, cek tautan Pages dan coba `/#aset/rogue`. Pasang `assets.jedamotion.tech` melalui Custom domains proyek Pages saat siap. Bila beralih dari hosting lama, cek target DNS lama sebelum mengganti pengaturan subdomain. Pertahankan DNS domain utama dan Studio.

### Menambah aset

1. Tambahkan file ke direktori kategori yang sesuai. Untuk model, gunakan GLB mandiri dengan tekstur tertanam.
2. Tambahkan satu entri ke `catalog.json`. Ikuti contoh dari kategori yang sama. Gunakan ID unik berhuruf kecil, data ukuran dalam byte, SHA-256 file, asal, lisensi, dan daftar klip yang benar. Jalankan `node -e "const b=require('fs').readFileSync(process.argv[1]);console.log(b.length,require('crypto').createHash('sha256').update(b).digest('hex'))" vehicles/sedan.glb` untuk memeriksa ukuran dan hash.
3. Simpan gambar di `thumb/<id>.webp`. Bila ingin membuat gambar secara lokal, instal Python Playwright dan Chromium dengan `python -m pip install playwright` lalu `python -m playwright install chromium`. Jalankan `python tools/thumbnails.py` untuk gambar yang belum ada atau `python tools/thumbnails.py sedan` untuk memperbarui satu gambar. Langkah ini opsional. Galeri menyediakan gambar pengganti jika thumbnail tidak tersedia.
4. Jalankan `node tools/build.mjs` dari akar repo. Script memeriksa file dan metadata, lalu membuat ulang direktori keluaran `dist/`. Untuk uji lokal, jalankan `python -m http.server 8080 --directory dist` dan buka http://localhost:8080.
5. Commit file, entri katalog dan thumbnail bersama. Setelah integrasi Git aktif, push ke `main` memicu build Pages. Tombol URL dan kode Three.js memakai versi commit dari `CF_PAGES_COMMIT_SHA`. Untuk kode Studio, unggah GLB yang sama ke perangkat terlebih dahulu.

### Pemeliharaan penampil

`viewer.js` sudah dibundel agar build Pages tidak membutuhkan instalasi paket. Sumbernya di `viewer-source.js`. Untuk membuat ulang setelah mengubah sumber, pasang `three@0.188.0` dan `esbuild@0.28.2` di lingkungan pengembangan, lalu jalankan `npx esbuild viewer-source.js --bundle --minify --format=esm --outfile=viewer.js`. Lisensi Three.js, Lucide dan Plus Jakarta Sans disertakan di root.

## Aset sehari-hari

[Daftar 32 model baru dan kredit](ASET.md) · [Galeri 20 model untuk diunduh dan dibuka di browser](Jeda-Aset-Sehari-hari.html) · [Kandidat yang masih berupa tautan](REFERENSI.md)

Semua entri di [catalog.json](catalog.json) punya kolom `environment`. Gunakan `indoor` dan `both` untuk ruangan, atau `outdoor` dan `both` untuk luar ruangan. Ini saran penempatan utama. Untuk penampang, peta, dan ilustrasi sains, pilih juga kategori sesuai isi adegan.

Setiap GLB baru menyertakan geometri dan materialnya. Gunakan `wheel_nodes` untuk mencari bagian roda yang terpisah. Daftar kosong berarti belum ada roda yang dipetakan. Untuk pemeran, cek `animations` dan `bones` sebelum meminta aksi. Stickman statis belum memiliki rig.

## Koleksi sains dan lingkungan

[Indeks untuk Studio dan AI](catalog.json) memuat 66 entri. Cari dengan kata kunci Indonesia atau Inggris, lalu gabungkan `base_url` dengan `path` dari entri pilihan. Untuk serial, ganti segmen `main` dengan SHA commit dan simpan ID serta versi yang sama antar episode.

| Pilihan | Kegunaan |
| --- | --- |
| [Astronomi](astronomy) | Delapan planet, Bulan, Matahari, asteroid, komet dan satelit. Setiap GLB mandiri, termasuk tekstur. Saturnus menyertakan cincin. |
| [Penampang Bumi](geology/earth-cutaway.glb) | Lihat dari arah (1, 0, 1) menuju pusat. Kerak dipertebal agar terlihat. |
| [Indonesia](geography) | PNG transparan khusus Indonesia dan JPG relief regional termasuk negara tetangga. Cakupan sama, utara di atas. |
| [Tekstur](textures) | Gunakan awan sebagai masker pada lapisan luar globe dan Bima Sakti sebagai panorama langit. |

![Relief regional Indonesia](geography/indonesia-relief.jpg)

## Pemakaian

Muat GLB dengan GLTFLoader Three.js, tambahkan cahaya dan pertahankan material asli. Semua bola berjari-jari satu unit, sumbu Y ke atas. Atur skala relatif, jarak dan kemiringan sesuai cerita. Gunakan sebagai ilustrasi pendidikan. Warna, ketebalan lapisan dan ukuran relatif disederhanakan. Peta tidak untuk navigasi.

## Kredit dan hak penggunaan

Pertahankan kredit per aset dari katalog beserta tautan sumber, ketentuan dan keterangan perubahan. Periksa ketentuan sumber sebelum menerbitkan hasil. Koleksi ini tidak memiliki satu lisensi yang berlaku untuk semua sumber.

- Tekstur tujuh planet selain Bumi, cincin Saturnus, awan dan Bima Sakti oleh [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Gambar diperkecil, dikodekan ulang dan untuk model dipetakan ke geometri 3D. Sertakan atribusi dan catat perubahan lanjutan.
- Globe, penampang dan siluet Indonesia menggunakan [Natural Earth](https://www.naturalearthdata.com/), domain publik.
- Bulan menggunakan [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) dari NASA Goddard Scientific Visualization Studio, Ernie Wright, NASA/GSFC/Arizona State University. Hindari kesan dukungan NASA.
- Relief menggunakan [NOAA NCEI ETOPO 2022](https://doi.org/10.25921/fd45-gt74), cuplikan permukaan 60 detik busur yang diperkecil, diwarnai dan diberi bayangan.

## Batch 2

![Pratinjau 15 model dari Three.js](batch-2.png)

- [Geologi](geology) memuat gunung api, penampang magma, zona subduksi dan profil Palung Jawa. Profil menggunakan cuplikan NOAA ETOPO 2022 dengan tinggi diperbesar. Model lainnya merupakan ilustrasi skematis.
- [Alam](nature), [bangunan](buildings), [properti](props) dan [kendaraan](vehicles) berisi model statis bergaya low-poly buatan Jeda. Belum ada lisensi terpisah untuk model asli Jeda.
- [Tanah berbatu](materials/rock-ground) menggunakan [Rock Ground dari Poly Haven](https://polyhaven.com/a/rock_ground), [CC0](https://polyhaven.com/license). Ketiga JPG diperkecil menjadi 512 × 512. Pasang diff sebagai map sRGB, nor_gl sebagai normalMap dan rough sebagai roughnessMap tanpa konversi sRGB.
- [RobotExpressive](characters/robot-expressive.glb) karya Tomás Laulhé (Quaternius) dengan modifikasi Don McCurdy, [sumber dan kredit](https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/RobotExpressive), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Jeda menormalkan bobot dan menata ulang mesh tangan. Robot pada pratinjau memakai klip Wave.

## Pose siap sejak frame pertama

Contoh untuk Three.js setelah GLTFLoader memuat robot. Pakai satu mixer per pemeran. Panggil fungsi sebelum render pertama agar pose duduk sudah terlihat. Untuk shot berikutnya, gunakan Wave saat robot berdiri. Klip ini menggerakkan tubuh penuh sehingga perlu pemisahan trek bila robot harus tetap duduk sambil melambai.

```js
const mixer = new THREE.AnimationMixer(gltf.scene)
function mulai(nama, poseAkhir = false) {
  const clip = THREE.AnimationClip.findByName(gltf.animations, nama)
  if (!clip) throw new Error(nama)
  mixer.stopAllAction()
  const action = mixer.clipAction(clip).reset()
  action.setLoop(THREE.LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  mixer.update(poseAkhir ? clip.duration : 0)
}
mulai('Sitting', true)
// Saat cut ke shot berdiri, panggil mulai('Wave')
// Jalankan mixer.update(deltaDetik) tiap frame.
```

Katalog mencantumkan 14 nama klip dan ekspresi Angry, Surprised, Sad. Rig ini belum menyediakan gerak bibir untuk dialog. Untuk karakter berbeda, periksa kompatibilitas tulang sebelum memakai ulang klip.

## Karakter manusia siap pakai

![Pratinjau karakter manusia di Three.js](characters/humans.png)

[Rogue](characters/rogue.glb) dan [Mage](characters/mage.glb) berasal dari [KayKit Adventurers 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0) karya Kay Lousberg, [CC0 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/blob/main/LICENSE.txt). Versi Jeda memuat 41 tulang dan 22 klip per karakter. Perlengkapan lepas dihapus, trek disederhanakan dan mesh berkulit dipindah ke akar adegan.

| Kebutuhan | Klip |
| --- | --- |
| Sudah duduk saat cut | Sit_Chair_Idle atau Sit_Floor_Idle |
| Terlihat mulai duduk atau bangun | Sit_Chair_Down atau Sit_Chair_StandUp |
| Menunggu atau berjalan | Idle atau Walking_A |
| Interaksi dengan benda | PickUp, Use_Item, Throw |
| Reaksi gembira | Cheer |

Gunakan AnimationMixer dengan akar gltf.scene dan panggil update(0) sebelum frame pertama. Untuk pose diam berulang gunakan LoopRepeat. Kursi dan benda perlu ditempatkan terpisah. Gerakan tangan tidak otomatis mengikuti objek dan model belum memiliki lip sync.

## Tambah dari kode

Tempel JavaScript atau buka berkas JS. Pilih **Jalankan**, periksa model dengan menggeser kamera, lalu simpan ke **Aset saya**. Kode dan model tersimpan di IndexedDB pada browser dan domain ini. Unduh JS sebagai cadangan yang bisa diedit dan GLB untuk dipakai di aplikasi lain. Menghapus data situs juga menghapus koleksi lokal. Aset lokal tidak diunggah ke GitHub.

Editor menyediakan THREE dan scene. Contoh sederhana berikut membuat pot bulat.

```js
const pot = new THREE.Mesh(
  new THREE.CylinderGeometry(0.4, 0.28, 0.5, 32),
  new THREE.MeshStandardMaterial({ color: 0xbb6146 })
)
pot.position.y = 0.25
scene.add(pot)
```

Bisa juga memakai return untuk mengembalikan Mesh atau Group. Gunakan geometri segitiga statis dengan warna material. Tekstur, rig, dan animasi belum didukung. Kode model berjalan di QuickJS dalam Worker tanpa DOM dan akses jaringan. Batas model 80.000 segitiga dan 400 bagian.

### Memperbarui bundel editor

Build situs biasa memakai berkas yang sudah disertakan. Jika mengubah maker/worker-source.js atau versi dependensi, jalankan dari akar repo dan sertakan hasil bundel dalam commit.

```sh
npm install --no-save three@0.188.0 esbuild@0.28.2 quickjs-emscripten-core@0.32.0 @jitl/quickjs-wasmfile-release-sync@0.32.0
node tools/bundle-maker.mjs
node tools/build.mjs
```

## Katalog Mint

Jeda Assets menggabungkan katalog bawaan, aset lokal pengguna, dan indeks dari [mintdotgg/free-3d-models](https://github.com/mintdotgg/free-3d-models). [Lisensi CC0 1.0](https://github.com/mintdotgg/free-3d-models/blob/main/LICENSE) mencakup metadata katalog, gambar pratinjau dan model yang dirujuk. Gambar dimuat dari mint.gg dan GLB dari cdn.mint.gg saat diperlukan. Ketersediaan aset eksternal bergantung pada Mint. File asli tidak disalin massal ke repo Jeda.

Indeks mint.json menyimpan models sebagai baris [slug, kunci CDN, byte, segitiga, koleksi, gaya, kategori Jeda, lokasi]. ID galeri memakai awalan mint- diikuti slug. Untuk ID Studio, aplikasi menghitung SHA-256 dari isi GLB yang diunduh. Unggah GLB itu di Studio sebelum memakai kode. Model Mint ditampilkan sebagai model statis.

Nama asli bisa dicari bersama padanan Indonesia untuk kata umum. Terjemahan dan lokasi adalah perkiraan berdasarkan nama dan kategori. Filter ringan, sedang dan berat memakai ukuran unduhan dengan batas 1 dan 2,5 MB. Performa GPU juga bergantung pada jumlah segitiga dan tekstur.

Untuk memperbarui snapshot, periksa perubahan lisensi dan data upstream, lalu jalankan dari akar repo dengan Python 3 dan Node.js 20+.

```sh
curl -fL https://raw.githubusercontent.com/mintdotgg/free-3d-models/main/catalog.json -o /tmp/mint-catalog.json
python3 tools/mint.py /tmp/mint-catalog.json
node tools/build.mjs
```

## Pustaka audio

Buka [Efek suara](https://assets.jedamotion.tech/audio.html#sfx) atau [Musik](https://assets.jedamotion.tech/audio.html#music). Cari berdasarkan nama atau kategori, putar satu audio, salin URL, atau unduh. Pemutaran dan unduhan memerlukan akses ke raw.githubusercontent.com.

- [Open Game SFX Index](https://github.com/Mcamento8/open-game-sfx-index) menyediakan 1.449 efek unik setelah deduplikasi SHA-256. Sumber asli tiap paket tersedia di kartu.
- [DURU-AI](https://github.com/uncle-sheepsky/duru-ai-cc0-bgm) menyediakan 39 musik yang ditandai original. Aransemen dikecualikan. Empat trek dengan bagian hening diberi tanda. Kategori suasana merupakan kurasi Jeda.

Kedua sumber menyatakan CC0. Katalog terpisah dari model 3D. Untuk integrasi, ambil /audio.json lalu gunakan roots[kind] + item.path untuk URL dan sources[item.pack] untuk kredit. Nilai kind adalah sfx atau music. Simpan pasangan kind dan id. Berkas audio tetap di repo sumber pada revisi terkunci.

Jalankan python3 tools/audio.py dari akar repo untuk membuat ulang metadata, kemudian node tools/build.mjs untuk memvalidasi dan membangun situs. Tinjau lisensi dan isi sebelum memperbarui revisi.

### Suara adegan

Tab awal [Adegan](https://assets.jedamotion.tech/audio.html#sfx) memuat 30 efek dan suasana CC0 dari [Terrarium](https://github.com/BrenoBertucci/Terrarium/blob/main/assets/audio/CREDITS.md), [overlay-motion](https://github.com/ricardo/overlay-motion/blob/main/docs/sfx-library.md) serta [QuietField dan Blanket](https://github.com/Gary06868/QuietField/blob/main/docs/audio-library.md). Ambil /scene-sfx.json untuk memperoleh URL langsung (url), sumber asli (source), durasi dalam detik dan SHA-256. Berkas ini dikurasi terpisah dari hasil tools/audio.py.

Tab ini juga menampilkan 187 suara dari paket impact-sounds, rpg-audio dan oga-footsteps milik katalog lama. Untuk semua 1.479 SFX, gabungkan scene-sfx.json dengan bagian sfx dari audio.json atau buka tab [Semua SFX](https://assets.jedamotion.tech/audio.html#all). Paket retro tetap tersedia di sana.
