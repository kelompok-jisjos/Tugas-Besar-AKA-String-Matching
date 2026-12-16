const $ = id => document.getElementById(id);
const SIZES = [10, 50, 100, 500, 1000, 5000, 10000];
const nf = n => n.toLocaleString('id-ID');
const f4 = v => (v == null ? '—' : v.toFixed(4));
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let items = generateDataset(10000), srcName = 'Dataset bawaan', history = [], chart;

const stress = () => $('dataMode').value === 'stress';
const cap = () => (stress() ? 10000 : items.length);
const setStatus = t => { $('status').textContent = t; };
const setInfo = () => { $('dsInfo').textContent = `${srcName}: ${nf(items.length)} produk`; };
const setBusy = b => document.querySelectorAll('#panel button').forEach(x => { x.disabled = b; });

function setTheme(theme) {
  const dark = theme === 'dark';
  document.body.dataset.theme = dark ? 'dark' : 'light';
  $('themeToggle').setAttribute('aria-pressed', String(dark));
  $('themeToggle').setAttribute('aria-label', `Ganti ke mode ${dark ? 'terang' : 'gelap'}`);
  if (!chart) return;

  const color = dark ? '#E5EDF5' : '#12263A';
  const gridColor = dark ? '#3B4D5E' : '#D5DEE6';
  chart.options.color = color;
  chart.options.plugins.legend.labels.color = color;
  for (const axis of Object.values(chart.options.scales)) {
    axis.ticks.color = color;
    axis.title.color = color;
    axis.grid.color = gridColor;
  }
  chart.update();
}

$('themeToggle').addEventListener('click', () => {
  setTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark');
});

function readN() {
  const v = $('size').value;
  return Math.max(1, Math.min(cap(), v === 'custom' ? parseInt($('customN').value) || 1 : +v));
}

function runCase(N) {
  const pat = $('kw').value.toLowerCase(), mode = $('mode').value;
  const texts = stress() ? Array(N).fill('a'.repeat(200)) : items.slice(0, N).map(p => p.text);
  const row = { N: texts.length, n: texts.reduce((s, t) => s + t.length, 0), m: pat.length, stress: stress() };
  if (mode !== 'rec') { const r = benchmark(naiveIterative, texts, pat); row.it = r.ms; row.matches = r.matches; }
  if (mode !== 'iter') { const r = benchmark(recursiveRunner, texts, pat); row.rc = r.ms; row.matches = r.matches; }
  history.push(row);
  render();
}

async function run(multi) {
  if (!$('kw').value) return setStatus('Isi kata kunci terlebih dahulu.');
  setBusy(true);
  let sizes = multi ? SIZES.filter(s => s <= cap()) : [readN()];
  if (!sizes.length) sizes = [cap()];
  for (const N of sizes) {
    setStatus(`Menguji N = ${nf(N)} …`);
    await new Promise(r => setTimeout(r, 30)); // beri kesempatan UI memperbarui tampilan
    runCase(N);
  }
  setStatus(`Selesai: ${sizes.length} pengujian.`);
  renderPreview(sizes[sizes.length - 1]);
  setBusy(false);
}

function ratioText(r) {
  if (r.it == null || r.rc == null || !(r.it > 0)) return '—';
  const d = r.rc - r.it;
  return `${d >= 0 ? '+' : ''}${d.toFixed(4)} ms (${(r.rc / r.it).toFixed(2)}×)`;
}

function render() {
  $('tbody').innerHTML = history.length
    ? history.map(r => `<tr><td>${nf(r.N)}${r.stress ? ' <span class="tag">stres</span>' : ''}</td><td>${nf(r.n)}</td><td>${r.m}</td><td>${nf(r.matches)}</td><td class="text-iter">${f4(r.it)}</td><td class="text-rec">${f4(r.rc)}</td><td>${ratioText(r)}</td></tr>`).join('')
    : '<tr><td colspan="7" class="empty">Belum ada pengujian. Atur kata kunci dan ukuran input, lalu jalankan.</td></tr>';
  const pts = k => { const m = new Map(); history.forEach(r => { if (r[k] != null) m.set(r.N, r[k]); }); return [...m].sort((a, b) => a[0] - b[0]).map(([x, y]) => ({ x, y })); };
  chart.data.datasets[0].data = pts('it');
  chart.data.datasets[1].data = pts('rc');
  chart.update();
  const both = history.filter(r => r.it > 0 && r.rc != null);
  const txt = both.length
    ? `Dari ${both.length} pengujian perbandingan, waktu rekursif rata-rata ${(both.reduce((s, r) => s + r.rc / r.it, 0) / both.length).toFixed(2)}× waktu iteratif.`
    : 'Pilih mode "Bandingkan keduanya" untuk melihat rasio rekursif terhadap iteratif.';
  $('summary').textContent = txt;
  $('analysis').textContent = both.length ? txt + ' Jumlah perbandingan karakter keduanya sama; selisih waktu berasal dari overhead pemanggilan fungsi dan alokasi frame pada rekursi.' : 'Jalankan benchmark multi-input untuk melihat perbandingan.';
}

function renderPreview(N) {
  const pat = $('kw').value.toLowerCase();
  if (stress() || !pat) { $('preview').innerHTML = '<li class="empty">Pratinjau produk tersedia pada mode data Produk Amazon dengan kata kunci terisi.</li>'; $('matchInfo').textContent = ''; return; }
  const found = items.slice(0, N).filter(p => naiveIterative(p.text, pat) > 0);
  $('matchInfo').textContent = `${nf(found.length)} produk cocok dari ${nf(Math.min(N, items.length))} produk (menampilkan maksimal 12).`;
  const re = new RegExp('(' + pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
  const hl = s => s.split(re).map((x, i) => (i % 2 ? `<mark>${esc(x)}</mark>` : esc(x))).join('');
  $('preview').innerHTML = found.length
    ? found.slice(0, 12).map(p => `<li class="py-2"><p class="font-semibold">${hl(p.title)}</p><p class="text-sm text-slate-500">${[esc(p.asin), hl(p.category), '$' + p.price, p.stars + ' bintang'].filter(Boolean).join(', ')}</p></li>`).join('')
    : `<li class="empty">Tidak ada produk yang cocok pada ${nf(Math.min(N, items.length))} produk pertama. Coba kata kunci lain, perbesar ukuran input, atau unggah CSV Kaggle asli.</li>`;
}

function exportCSV() {
  if (!history.length) return setStatus('Belum ada data untuk diekspor.');
  const head = 'N_produk,total_karakter_n,panjang_keyword_m,produk_cocok,iteratif_ms,rekursif_ms,rasio_rekursif_per_iteratif,data_uji';
  const lines = history.map(r => [r.N, r.n, r.m, r.matches, r.it?.toFixed(4) ?? '', r.rc?.toFixed(4) ?? '', r.it > 0 && r.rc != null ? (r.rc / r.it).toFixed(4) : '', r.stress ? 'stres' : 'amazon'].join(','));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([[head, ...lines].join('\n')], { type: 'text/csv' }));
  a.download = 'hasil-benchmark-naive-search.csv';
  a.click();
}

chart = new Chart($('chart'), {
  type: 'line',
  data: { datasets: [
    { label: 'Iteratif', data: [], borderColor: '#0F766E', backgroundColor: '#0F766E', tension: .2 },
    { label: 'Rekursif', data: [], borderColor: '#6D28D9', backgroundColor: '#6D28D9', tension: .2 }] },
  options: { maintainAspectRatio: false, scales: {
    x: { type: 'logarithmic', title: { display: true, text: 'Ukuran input N (produk)' } },
    y: { beginAtZero: true, title: { display: true, text: 'Running time (ms)' } } } }
});

$('runBtn').onclick = () => run(false);
$('multiBtn').onclick = () => run(true);
$('resetBtn').onclick = () => { history = []; render(); setStatus('Tabel direset.'); };
$('csvBtn').onclick = exportCSV;
$('logX').onchange = e => { chart.options.scales.x.type = e.target.checked ? 'logarithmic' : 'linear'; chart.update(); };
$('size').onchange = () => $('customN').classList.toggle('hidden', $('size').value !== 'custom');
$('kw').oninput = () => renderPreview(readN());
$('dataMode').onchange = () => renderPreview(readN());
$('bestBtn').onclick = () => { $('kw').value = 'ZebraQuantum'; $('dataMode').value = 'real'; renderPreview(readN()); setStatus('Best case: karakter pertama "z" hampir tidak pernah cocok.'); };
$('worstBtn').onclick = () => { $('kw').value = 'a'.repeat(19) + 'b'; $('dataMode').value = 'stress'; renderPreview(readN()); setStatus('Worst case: teks "a" × 200 dengan pola "a" × 19 + "b".'); };
const CSV_LIMIT = 30 * 1024 * 1024; // file besar: baca 30 MB pertama saja (puluhan ribu baris)
$('csv').onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const big = file.size > CSV_LIMIT, rd = new FileReader();
  setStatus('Membaca file …');
  rd.onerror = () => setStatus('Gagal membaca file.');
  rd.onload = () => {
    let txt = rd.result;
    if (big) txt = txt.slice(0, txt.lastIndexOf('\n')); // buang baris terakhir yang terpotong
    const p = csvToProducts(txt);
    if (!p.length) return setStatus(!p.headers ? 'File kosong atau gagal dibaca.' : p.headers.includes('title') ? 'Tidak ada baris produk yang valid.' : `Kolom "title" tidak ditemukan. Kolom terbaca: ${p.headers.slice(0, 8).join(', ')}.`);
    items = p; srcName = file.name; setInfo();
    setStatus(`${nf(p.length)} produk dimuat dari ${file.name}${big ? ' (30 MB pertama)' : ''}.`);
    renderPreview(Math.min(1000, items.length));
  };
  rd.readAsText(big ? file.slice(0, CSV_LIMIT) : file);
  e.target.value = '';
};

setInfo(); render(); renderPreview(1000); setTheme('light');
