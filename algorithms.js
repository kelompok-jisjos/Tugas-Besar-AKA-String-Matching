
// =====================================================
// NAIVE STRING MATCHING
// Iteratif vs Rekursif
// Case-insensitive (huruf besar/kecil dianggap sama)
// =====================================================

// Menyiapkan teks dan kata kunci sebelum pencarian
function prepareInput(text, pattern) {
  const safeText = String(text ?? "");
  const safePattern = String(pattern ?? "").trim();

  return {
    text: safeText.toLowerCase(),
    pattern: safePattern.toLowerCase()
  };
}

// =====================================================
// 1. ALGORITMA ITERATIF
// =====================================================

function naiveIterative(text, pattern) {
  const prepared = prepareInput(text, pattern);

  const normalizedText = prepared.text;
  const normalizedPattern = prepared.pattern;

  const n = normalizedText.length;
  const m = normalizedPattern.length;

  let count = 0;

  // Menangani kata kunci kosong atau lebih panjang dari teks
  if (m === 0 || m > n) {
    return 0;
  }

  // Menggeser posisi awal pencarian
  for (let i = 0; i <= n - m; i++) {
    let j;

    // Membandingkan karakter teks dengan kata kunci
    for (j = 0; j < m; j++) {
      if (normalizedText[i + j] !== normalizedPattern[j]) {
        break;
      }
    }

    // Jika semua karakter cocok, tambahkan jumlah kecocokan
    if (j === m) {
      count++;
    }
  }

  return count;
}

// =====================================================
// 2. ALGORITMA REKURSIF
// =====================================================

// Fungsi rekursif untuk memeriksa posisi pencarian
function naiveSearchRecursiveCore(text, pattern, i) {
  const n = text.length;
  const m = pattern.length;

  // Base case: semua posisi pencarian sudah diperiksa
  if (i > n - m) {
    return 0;
  }

  let j;

  // Membandingkan karakter teks dengan kata kunci
  for (j = 0; j < m; j++) {
    if (text[i + j] !== pattern[j]) {
      break;
    }
  }

  // Menghitung kecocokan pada posisi sekarang
  const currentMatch = (j === m) ? 1 : 0;

  // Recursive case: lanjut ke posisi berikutnya
  return currentMatch +
    naiveSearchRecursiveCore(text, pattern, i + 1);
}

// Fungsi utama untuk menyiapkan input rekursif
function naiveSearchRecursive(text, pattern) {
  const prepared = prepareInput(text, pattern);

  const normalizedText = prepared.text;
  const normalizedPattern = prepared.pattern;

  const n = normalizedText.length;
  const m = normalizedPattern.length;

  // Menangani kata kunci kosong atau lebih panjang dari teks
  if (m === 0 || m > n) {
    return 0;
  }

  return naiveSearchRecursiveCore(
    normalizedText,
    normalizedPattern,
    0
  );
}

// =====================================================
// 3. BENCHMARK
// Mengukur waktu eksekusi dan jumlah produk cocok
// =====================================================

function benchmark(fn, texts, pattern, runs = 9) {

  // Memastikan input benchmark benar
  if (typeof fn !== "function") {
    throw new TypeError("Fungsi algoritma tidak valid.");
  }

  if (!Array.isArray(texts)) {
    throw new TypeError("Data teks harus berupa array.");
  }

  // Mengubah kata kunci menjadi string dan menghapus spasi luar
  const safePattern = String(pattern ?? "").trim();

  // Tidak melakukan benchmark jika kata kunci kosong
  if (safePattern.length === 0) {
    return {
      ms: 0,
      matches: 0,
      runs: 0,
      valid: false,
      message: "Kata kunci tidak boleh kosong."
    };
  }

  // Menyiapkan seluruh teks produk
  const safeTexts = texts.map(text => String(text ?? ""));

  // Jika tidak ada data produk
  if (safeTexts.length === 0) {
    return {
      ms: 0,
      matches: 0,
      runs: 0,
      valid: true,
      consistent: true
    };
  }

  // Memastikan jumlah pengujian minimal 3 dan ganjil
  let runCount = Number.isFinite(runs)
    ? Math.max(3, Math.floor(runs))
    : 9;

  if (runCount % 2 === 0) {
    runCount++;
  }

  // ===================================================
  // A. WARM-UP
  // Memberikan kesempatan mesin menjalankan optimasi JIT
  // ===================================================

  const warmupRounds = 2;
  const sampleSize = Math.min(200, safeTexts.length);

  for (let w = 0; w < warmupRounds; w++) {
    for (let k = 0; k < sampleSize; k++) {
      fn(safeTexts[k], safePattern);
    }
  }

  // ===================================================
  // B. PENGUKURAN RUNNING TIME
  // ===================================================

  const times = [];
  const matchCounts = [];

  for (let r = 0; r < runCount; r++) {
    let matches = 0;

    const start = performance.now();

    // Menguji seluruh produk
    for (let k = 0; k < safeTexts.length; k++) {
      if (fn(safeTexts[k], safePattern) > 0) {
        matches++;
      }
    }

    const end = performance.now();

    times.push(end - start);
    matchCounts.push(matches);
  }

  // ===================================================
  // C. MENGHITUNG MEDIAN
  // ===================================================

  times.sort((a, b) => a - b);

  const medianTime = times[Math.floor(runCount / 2)];

  // Memastikan hasil jumlah produk cocok selalu sama
  const expectedMatches = matchCounts[0];

  const consistent = matchCounts.every(
    count => count === expectedMatches
  );

  return {
    ms: medianTime,
    matches: expectedMatches,
    runs: runCount,
    valid: true,
    consistent: consistent
  };
}

// =====================================================
// 4. EXPORT MODULE
// =====================================================

if (typeof module !== "undefined") {
  module.exports = {
    naiveIterative,
    naiveSearchRecursive,
    benchmark
  };
}
