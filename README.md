# jeda-asset-library

Asset Jeda Motion Universal

## Koleksi sains

[Indeks untuk Studio dan AI](catalog.json) memuat 14 aset. Cari dengan kata kunci Indonesia atau Inggris, lalu gabungkan `base_url` dengan `path` dari entri pilihan. Untuk serial, ganti segmen `main` dengan SHA commit dan simpan ID serta versi yang sama antar episode.

| Pilihan | Kegunaan |
| --- | --- |
| [Astronomi](astronomy) | Delapan planet dan Bulan. Setiap GLB mandiri, termasuk tekstur. Saturnus menyertakan cincin. |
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
