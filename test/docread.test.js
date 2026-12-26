"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
require("../docread.js");
const D = globalThis.DocRead, baris = (t) => D.dariTeks(t);

test("tarikh: julat, singkatan dan nombor", () => {
  const j = (t) => { const x = D.tarikh(t, 2027); return x && [x.dari, x.hingga]; };
  assert.deepEqual(j("5 - 11 Februari 2027"), ["2027-02-05", "2027-02-11"]);
  assert.deepEqual(j("28 Mei - 6 Jun 2027"), ["2027-05-28", "2027-06-06"]);
  assert.deepEqual(j("17/05/2027 - 21/05/2027"), ["2027-05-17", "2027-05-21"]);
  assert.deepEqual(j("16.9.2027 (Khamis)"), ["2027-09-16", "2027-09-16"]);
  assert.equal(j("31 Februari 2027"), null);
});

test("masa: waktu sekolah dan format 4 digit", () => {
  const m = (t) => { const x = D.masa(t); return [x.mula, x.tamat]; };
  assert.deepEqual(m("7.30 - 8.30 pagi"), ["07:30", "08:30"]);
  assert.deepEqual(m("12.00 - 1.00 t.hari"), ["12:00", "13:00"]);
  assert.deepEqual(m("0620-0655pagi"), ["06:20", "06:55"]);
});

test("takwim senarai: jenis dan baris yang tidak difahami", () => {
  const t = D.takwim(baris(`TARIKH | PROGRAM
5 - 11 Februari 2027 | Cuti Tahun Baharu Cina
18 - 29 Oktober 2027 | Ujian Akhir Sesi Akademik
20 Mei 2027 | Mesyuarat penyediaan ujian
akan dimaklumkan | Sukan Tahunan`), 2027);
  assert.deepEqual(t.map((e) => e.jenis), ["cuti", "program", "ujian"]);
  assert.equal(t.tinggal.length, 1);
});

test("takwim grid setahun: hari berturutan digabung", () => {
  const t = D.takwim([
    ["JANUARI 2027", "", "", "FEBRUARI 2027", "", "", "MAC 2027", "", ""],
    ["4", "ISN", "HARI PERTAMA PERSEKOLAHAN", "4", "KHA", "", "4", "KHA", ""],
    ["5", "SEL", "", "5", "JUM", "", "5", "JUM", ""],
    ["6", "RAB", "", "6", "SAB", "", "6", "SAB", "CUTI PENGGAL 1"],
    ["7", "KHA", "", "7", "AHA", "", "7", "AHA", "CUTI PENGGAL 1"],
  ], 2027);
  assert.deepEqual(t.map((e) => [e.dari, e.hingga, e.jenis]), [["2027-01-04", "2027-01-04", "program"], ["2027-03-06", "2027-03-07", "cuti"]]);
});

test("rancangan: senarai mengikut hari", () => {
  const r = D.rancangan(baris(`HARI 1: ISNIN (4 JANUARI 2027)
MASA | AKTIVITI | SASARAN
7.00 - 7.30 pagi | Ketibaan murid | Semua murid
7.30 - 8.30 pagi | Taklimat ibu bapa | Tahun 1
HARI 2: SELASA (5 JANUARI 2027)
MASA | AKTIVITI | SASARAN
7.30 - 8.00 pagi | Senamrobik | Semua murid`), 2027);
  assert.deepEqual(r.map((h) => [h.hari_ke, h.tarikh, h.aktiviti.length]), [[1, "2027-01-04", 2], [2, "2027-01-05", 1]]);
  assert.equal(r[0].aktiviti[1].catatan, "Sasaran: Tahun 1");
});

test("rancangan: grid Isnin hingga Jumaat, dua minggu", () => {
  const r = D.rancangan(baris(`PROGRAM TRANSISI TAHUN 1 - FASA PENYESUAIAN
MINGGU 1 (4 - 8 Januari 2027)
MASA | ISNIN | SELASA | RABU | KHAMIS | JUMAAT
8.00 - 9.00 | Kenali diri | Kenali kelas | Lawatan kantin | Bercerita | Kita serupa
MINGGU 2 (11 - 15 Januari 2027)
MASA | ISNIN | SELASA | RABU | KHAMIS | JUMAAT
8.00 - 9.00 | Melukis | Menyanyi | Membilang | Membaca | Bermain`), 2027);
  assert.equal(r.length, 10);
  assert.equal(r[9].tarikh, "2027-01-15");
  assert.equal(r[9].fasa, "Fasa Penyesuaian");
  assert.equal(r[9].aktiviti[0].tajuk, "Bermain");
});

test("jadual: hari × masa, waktu bersambung digabung", () => {
  const b = baris(`JADUAL WAKTU GURU
NAMA GURU: CIKGU CONTOH
HARI | 7.00-7.30 | 7.30-8.00 | 8.00-8.30 | 8.30-9.00
ISNIN | MT 2B | MT 2B | REHAT | SN (4 Bestari)
SELASA | | | REHAT | BM/1A`), j = D.jadual(b);
  assert.deepEqual(j.map((x) => [x.hari, x.mula, x.tamat, x.subjek, x.kelas]), [[1, "07:00", "08:00", "MT", "2B"], [1, "08:30", "09:00", "SN", "4 Bestari"], [2, "08:30", "09:00", "BM", "1A"]]);
  assert.equal(j[0].guru, "CIKGU CONTOH");
  assert.equal(D.teka(b, 2027), "jadual");
});

test("jadual: sel bercantum mengambil dua waktu", () => {
  const s = ["ISNIN", "MT\n2B", "", "SN\n4A"]; s.lebar = { 1: 2 };
  const j = D.jadual([["HARI", "7.00-7.30", "7.30-8.00", "8.00-8.30", "8.30-9.00"], s]);
  assert.deepEqual(j.map((x) => [x.mula, x.tamat]), [["07:00", "08:00"], ["08:00", "08:30"]]);
});

test("jadual: kelas, masa × hari", () => {
  const j = D.jadual(baris(`JADUAL WAKTU KELAS 1 AMANAH
MASA | ISNIN | SELASA | RABU
7.00 - 7.30 | BM | MT | BI
7.30 - 8.00 | BM | SN | PJ`));
  assert.equal(j.length, 5);
  assert.deepEqual([j[0].mula, j[0].tamat, j[0].kelas], ["07:00", "08:00", "1 AMANAH"]);
});

test("teka: program transisi bukan jadual waktu", () => {
  assert.equal(D.teka(baris(`PROGRAM TRANSISI TAHUN 1
MINGGU 1 (4 - 8 Januari 2027)
MASA | ISNIN | SELASA | RABU
8.00 - 9.00 | Kenali diri | Kenali kelas | Lawatan kantin`), 2027), "rancangan");
});
