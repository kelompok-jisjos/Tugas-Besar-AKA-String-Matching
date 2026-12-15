# Naive String Matching: Iteratif vs Rekursif (Amazon Products 2023)

Tugas Besar Analisis Kompleksitas Algoritma, semester ganjil 2026/2027. Aplikasi web statis (HTML5, Tailwind CSS CDN, Vanilla JS, Chart.js CDN) tanpa build step.

## Struktur
- `index.html`: antarmuka utama
- `style.css`: styling tambahan (highlight, tabel, scrollbar)
- `dataset.js`: generator 10.000 produk bergaya Amazon 2023 dan parser CSV
- `algorithms.js`: Naive String Matching iteratif, rekursif, dan fungsi benchmark
- `app.js`: logika UI, tabel, grafik, export CSV

## Menjalankan lokal
Buka `index.html` di browser, atau jalankan `python -m http.server` lalu buka `http://localhost:8000`.

## Deploy ke GitHub Pages
1. Push semua file ke repository GitHub (di root repository).
2. Buka Settings, lalu Pages.
3. Pada Build and deployment, pilih Deploy from a branch, branch `main`, folder `/ (root)`, lalu Save.
4. Tunggu beberapa menit, situs aktif di `https://<username>.github.io/<nama-repo>/`.

## Dataset
Bawaan: 10.000 produk sintetis dengan struktur `asin, title, category, price, stars`. Opsional: unggah potongan CSV dari [Amazon Products Dataset 2023](https://www.kaggle.com/datasets/asaniczka/amazon-products-dataset-2023-1-4m-products). Kolom yang dibaca: `title` (wajib), `asin`, `categoryName`, `price`, `stars`. Maksimal 100.000 baris pertama.
