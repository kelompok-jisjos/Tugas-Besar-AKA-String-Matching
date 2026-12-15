// Naive String Matching: menghitung jumlah posisi geser di mana pattern cocok dengan text.
// Worst case O(n·m), best case Ω(n). Hanya satu teks produk per pemanggilan.

function naiveIterative(text, pattern) {
  const n = text.length, m = pattern.length;
  let count = 0;
  for (let i = 0; i <= n - m; i++) {          // outer loop: posisi geser teks
    let j;
    for (j = 0; j < m; j++) {                  // inner loop: bandingkan pattern
      if (text[i + j] !== pattern[j]) break;
    }
    if (j === m) count++;
  }
  return count;
}

function naiveSearchRecursive(text, pattern, i = 0) {
  const n = text.length, m = pattern.length;
  if (i > n - m) return 0;                     // base case: posisi geser habis
  let j;
  for (j = 0; j < m; j++) {
    if (text[i + j] !== pattern[j]) break;
  }
  // bukan tail call: satu frame call stack ditambahkan per posisi geser
  return (j === m ? 1 : 0) + naiveSearchRecursive(text, pattern, i + 1);
}

const recursiveRunner = (text, pattern) => naiveSearchRecursive(text, pattern, 0);

// Mengukur seluruh daftar teks (satu teks per produk). Hasil = median dari `runs` kali ukur (ms).
function benchmark(fn, texts, pattern, runs = 3) {
  texts.slice(0, 200).forEach(t => fn(t, pattern)); // pemanasan JIT
  const times = [];
  let matches = 0;
  for (let r = 0; r < runs; r++) {
    matches = 0;
    const start = performance.now();
    for (let k = 0; k < texts.length; k++) if (fn(texts[k], pattern) > 0) matches++;
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  return { ms: times[Math.floor(runs / 2)], matches };
}

if (typeof module !== 'undefined') module.exports = { naiveIterative, naiveSearchRecursive, benchmark };
