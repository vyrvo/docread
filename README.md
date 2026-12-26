# DocRead

Pembaca dokumen sekolah oleh Vyrvo. Membaca **takwim, program orientasi dan program transisi** daripada PDF, Word (.docx) dan Excel (.xlsx) **tanpa AI dan tanpa token**. Semua bacaan berlaku dalam pelayar; dokumen tidak dihantar ke mana-mana.

## Cuba

Buka `index.html` dalam pelayar (perlu internet untuk memuatkan JSZip dan pdf.js). Pilih fail, semak hasilnya, kemudian salin ke Excel.

## Guna dalam aplikasi

Muatkan JSZip 3.10.1 dan pdf.js 3.11.174 (termasuk `pdf.worker.min.js`) sebelum `docread.js`. Salin tag `<script>` daripada `index.html`.

```js
const { baris, imbasan } = await DocRead.fail(file);   // File daripada <input type="file">
if (imbasan) throw new Error("Tiada teks untuk dibaca");

const takwim = DocRead.takwim(baris, 2027);
// [{ nama, dari, hingga, jenis }]   jenis: "ujian" | "cuti" | "program"

const hari = DocRead.rancangan(baris, 2027);
// [{ hari_ke, tarikh, fasa, aktiviti: [{ mula, tamat, tajuk, huraian, catatan }] }]

takwim.tinggal;   // baris yang tidak difahami, untuk dipaparkan kepada pengguna
```

| Fungsi | Kegunaan |
|---|---|
| `fail(file, maju?)` | Fail kepada baris dan sel. `maju(halaman, jumlah)` untuk PDF |
| `takwim(baris, tahun)` | Senarai tarikh, atau grid 12 bulan |
| `rancangan(baris, tahun)` | Aktiviti mengikut hari dan masa |
| `teka(baris, tahun)` | Meneka jenis dokumen: `"takwim"` atau `"rancangan"` |
| `dariTeks(teks)` | Teks yang ditampal kepada baris (`\|`, tab atau 3 ruang sebagai pemisah) |
| `tarikh(teks, tahun)`, `masa(teks)` | Mengenal pasti tarikh atau masa dalam teks |

Hasil bacaan ialah cadangan. Sentiasa beri pengguna peluang menyemak sebelum menyimpan.

## Had

- Gambar dan PDF imbasan tidak dibaca (tiada OCR). `fail` memulangkan `imbasan: true`.
- `.doc` dan `.xls` lama tidak disokong. Simpan semula sebagai `.docx`, `.xlsx` atau PDF.
- Susun atur yang luar biasa mungkin tidak difahami sepenuhnya.

## Ujian

```
npm test
```

Perlu Node 20 atau lebih baharu. Jangan masukkan dokumen sekolah sebenar ke dalam repo ini.
