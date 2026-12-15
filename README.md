# PayGrid HR — Sistem Payroll & Kerja Lebih Masa (OT) Malaysia

Aplikasi web **PayGrid HR** membantu pasukan HR Korporat mengurus, menyemak, dan berkongsi laporan kos kerja lebih masa (OT) jabatan secara teratur serta selamat—tanpa mendedahkan maklumat gaji pokok atau potongan peribadi pekerja kepada pihak luar HR.

## Pautan Aplikasi

Anda boleh terus mencuba dan menggunakan aplikasi ini melalui pautan berikut:

- **Buka Aplikasi PayGrid HR:** https://ais-pre-te5omlz7j474dg5i7vhjn3-723955285293.asia-southeast1.run.app

---

## Apa Yang Aplikasi Ini Boleh Buat?

Aliran kerja dibahagikan kepada **4 langkah mudah** pada menu sebelah kiri:

1. **1. Upload & Merge (Muat Naik & Gabung Data)**
   - Memadankan fail induk gaji (SAP) dengan rekod kehadiran dan OT (e-Time) mengikut ID staf.
   - Menyokong muat naik fail CSV baharu serta memaparkan status padanan rekod (*Padan*, *Rekod Baru*, atau *Perlu Semakan ID*).

2. **2. Union & Movement Review (Semakan Kesatuan & Pergerakan Staf)**
   - Memudahkan HR menyemak keahlian kesatuan (*KSMB*, *NUJ*, atau *Bukan Kesatuan*) dan perubahan bulanan staf seperti kenaikan pangkat, pertukaran jabatan, atau staf baharu.
   - HR boleh melaraskan kelayakan OT dan mengesahkan rekod secara individu atau sekali gus.

3. **3. HR Full Report (Laporan Penuh HR — Sulit)**
   - Paparan dalaman khas untuk HR Korporat yang merangkumi gaji pokok, elaun tetap, kos OT, potongan berkanun (KWSP, PERKESO/SIP, PCB), dan gaji bersih.
   - Menyokong paparan ringkasan mengikut Business Unit / Jabatan atau lejar terperinci pekerja, berserta muat turun laporan CSV.

4. **4. Share to Dept Admin (Paparan Admin Jabatan — OT Sahaja)**
   - Menyediakan pratonton matriks kos OT bulanan (Januari–November 2026 dan Jumlah YTD) mengikut *Business Unit* (`STMB`, `NSTP`, `MTV`, `OMN`) dan *Jabatan*.
   - **Mod Terhad & Privasi:** Hanya kos OT dan jumlah jam OT dipaparkan—kolum gaji pokok dan potongan peribadi disembunyikan sepenuhnya.
   - Menyokong muat turun fail Excel/CSV jabatan serta penjanaan pautan perkongsian terhad untuk Ketua atau Admin Jabatan.

---

## Cara Menjalankan di Komputer Sendiri (Jika Perlu)

Jika anda ingin menjalankan projek ini secara tempatan daripada GitHub:

1. Pastikan **Node.js** sudah dipasang pada komputer anda.
2. Pasang pakej yang diperlukan:
   ```bash
   npm install
   ```
3. Mulakan pelayan pembangunan:
   ```bash
   npm run dev
   ```
4. Buka pelayar web dan layari `http://localhost:3000`.
