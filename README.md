# Creative Studio Intake

Portal permohonan produksi kreatif untuk pasukan penyiaran dan media menguruskan tempahan unit kreatif, menyemak kesediaan bahan (*asset readiness*), mengira jangka masa siap secara automatik, dan memantau status permohonan dalam satu tempat.

---

## Pautan Aplikasi (Live Demo)

Anda boleh terus mencuba aplikasi ini melalui pautan di bawah:

- **Aplikasi:** [https://ais-pre-bffjpjecfci5pv3pvpjtwm-992068930601.asia-northeast1.run.app](https://ais-pre-bffjpjecfci5pv3pvpjtwm-992068930601.asia-northeast1.run.app)

> **Log Masuk Demo:** Medan e-mel dan kata laluan sudah diisi secara automatik pada skrin log masuk (`amirul.hakim@mediacorp.com.my` / `StudioPass2025!`). Anda hanya perlu klik **Sign In to Studio Portal** untuk mula mencuba.

---

## Apa Yang Aplikasi Ini Boleh Buat?

1. **Log Masuk Staf**
   - Skrin log masuk portal dalaman dengan fungsi lihat/sembunyi kata laluan (*show/hide password*) dan simpanan sesi log masuk.

2. **Langkah 1 — Pilih Unit Kreatif (*Select Creative Units*)**
   - Pilih satu atau lebih unit yang diperlukan untuk kempen (*Creative Copywriting*, *Graphic Design*, *Motion Design*, *OAP & Radio Ad*, *Audio Requirements*, *Set Design*).
   - Jumlah hari asas (*base lead time*) dikira secara automatik berdasarkan unit yang paling lama tempoh siapnya.

3. **Langkah 2 — Keperluan & Kesediaan Bahan (*Requirements & Readiness*)**
   - Isi tajuk projek dan sinopsis program (atau tandakan jika sinopsis belum sedia).
   - Nyatakan status kesediaan penggambaran (*Shooting*), rakaman mentah (*Raw Footage*), dan *Key Visual (KV)*.
   - Tetapkan keperluan khusus bagi setiap unit yang dipilih, termasuk muat naik fail rujukan (*moodboard/floorplan*) dan bajet muzik.
   - Panel **Live Requirement Summary** di sebelah kanan sentiasa mengemas kini anggaran masa siap secara langsung.

4. **Langkah 3 — Garis Masa Pintar (*Smart Timeline*)**
   - Paparan pecahan faktor yang menambah hari bekerja (contoh: lokasi penggambaran `+5 hari`, editor luar `+3 hari`, ketiadaan KV `+2 hari`).
   - Kalendar interaktif yang mengunci tarikh lebih awal daripada tarikh siap realistik paling awal (*Earliest Realistic Delivery Date*), tidak termasuk hujung minggu.

5. **Langkah 4 — Semakan Akhir (*Final Brief Review*)**
   - Ringkasan lengkap semua maklumat projek, unit dipilih, status kesediaan, spesifikasi, dan tarikh siap yang dikunci.
   - Butang **Edit** di setiap bahagian memudahkan pengguna membuat pembetulan sebelum hantar.

6. **Pengesahan & Papan Pemuka (*Confirmation & My Requests*)**
   - Setiap permohonan yang dihantar mendapat nombor ID unik (contoh: `#CS-2026-084`) dan disimpan ke dalam senarai **My Requests**.
   - Menyokong carian, penapisan mengikut status (*All*, *Submitted*, *In Production*), serta paparan butiran penuh apabila baris jadual diklik.
   - Draf dan senarai permohonan disimpan secara automatik dalam pelayar (`localStorage`).

---

## Teknologi Yang Digunakan

- **React 19** & **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Material Symbols** & **Plus Jakarta Sans / DM Sans**

---

## Cara Jalankan Secara Tempatan (*Local Setup*)

Pastikan anda sudah memasang **Node.js** (versi 18 ke atas), kemudian jalankan arahan berikut di terminal:

```bash
# 1. Klon repositori ini
git clone <url-repo-github-anda>
cd <nama-folder-repo>

# 2. Pasang semua pakej yang diperlukan
npm install

# 3. Jalankan pelayan pembangunan (development server)
npm run dev
```

Selepas itu, buka pelayar dan layari `http://localhost:3000`.

### Arahan Lain Yang Berguna

- `npm run build` — Membina fail produksi ke dalam folder `dist/`
- `npm run lint` — Menyemak ralat TypeScript (`tsc --noEmit`)
