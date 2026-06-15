/* =========================================================
   APP.JS - Penghubung logika DES dengan tampilan (UI)
   ========================================================= */

// ---------- STATE ----------
let currentMode = 'encrypt';

// ---------- DOM REFERENCES ----------
const $ = (id) => document.getElementById(id);

const inputText = $('inputText');
const inputKey = $('inputKey');
const inputTextLabel = $('inputTextLabel');
const modeToggle = $('modeToggle');
const btnRun = $('btnRun');
const btnReset = $('btnReset');
const btnRoundTrip = $('btnRoundTrip');
const errorMsg = $('errorMsg');
const resultsContainer = $('resultsContainer');
const emptyState = $('emptyState');
const roundTripPanel = $('roundTripPanel');
const roundTripResult = $('roundTripResult');

// ---------- MODE TOGGLE ----------
modeToggle.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-mode]');
  if (!btn) return;
  currentMode = btn.dataset.mode;
  [...modeToggle.querySelectorAll('button')].forEach(b => b.classList.toggle('active', b === btn));
  inputTextLabel.textContent = currentMode === 'encrypt' ? 'Plaintext' : 'Ciphertext';
});

// ---------- RESET ----------
btnReset.addEventListener('click', () => {
  inputText.value = '';
  inputKey.value = '';
  hideError();
  resultsContainer.style.display = 'none';
  emptyState.style.display = '';
  roundTripPanel.style.display = 'none';
});

// ---------- ERROR HANDLING ----------
function showError(msg) {
  errorMsg.textContent = '⚠ ' + msg;
  errorMsg.classList.add('show');
}
function hideError() {
  errorMsg.classList.remove('show');
}

// ---------- BIT FORMATTING HELPERS ----------

/**
 * Bagi string biner menjadi kelompok 8-bit dengan spasi, untuk keterbacaan.
 */
function groupBits(bin, groupSize = 8) {
  const groups = [];
  for (let i = 0; i < bin.length; i += groupSize) {
    groups.push(bin.substr(i, groupSize));
  }
  return groups.join(' ');
}

function fmtBinHex(bin) {
  return `${groupBits(bin)}  (hex: ${DES.binToHex(bin)})`;
}

// ---------- RUN BUTTON ----------
btnRun.addEventListener('click', () => {
  hideError();
  roundTripPanel.style.display = 'none';
  try {
    const text = normalizeAndRun();
    resultsContainer.style.display = '';
    emptyState.style.display = 'none';
  } catch (err) {
    showError(err.message);
  }
});

function normalizeAndRun() {
  const label = currentMode === 'encrypt' ? 'Plaintext' : 'Ciphertext';
  const dataNorm = DES.normalizeInput(inputText.value, label);
  const keyNorm = DES.normalizeInput(inputKey.value, 'Kunci');

  const result = DES.runDES(dataNorm.binary, keyNorm.binary, currentMode);
  renderAll(result, dataNorm, keyNorm);
  return result;
}

// ---------- ROUND-TRIP TEST ----------
btnRoundTrip.addEventListener('click', () => {
  hideError();
  try {
    const label = currentMode === 'encrypt' ? 'Plaintext' : 'Ciphertext';
    const dataNorm = DES.normalizeInput(inputText.value, label);
    const keyNorm = DES.normalizeInput(inputKey.value, 'Kunci');

    // Jalankan proses utama (sesuai mode saat ini)
    const first = DES.runDES(dataNorm.binary, keyNorm.binary, currentMode);
    renderAll(first, dataNorm, keyNorm);
    resultsContainer.style.display = '';
    emptyState.style.display = 'none';

    // Jalankan proses kebalikannya untuk verifikasi round-trip
    const reverseMode = currentMode === 'encrypt' ? 'decrypt' : 'encrypt';
    const second = DES.runDES(first.finalOutput, keyNorm.binary, reverseMode);

    const original = dataNorm.binary;
    const restored = second.finalOutput;
    const match = original === restored;

    roundTripPanel.style.display = '';
    roundTripResult.className = 'roundtrip-result ' + (match ? 'pass' : 'fail');
    roundTripResult.innerHTML = `
      <span class="status-icon">${match ? '✓' : '✗'}</span>
      <div>
        <div><b>${match ? 'BERHASIL' : 'GAGAL'}</b> — ${currentMode === 'encrypt' ? 'Enkripsi → Dekripsi' : 'Dekripsi → Enkripsi'} ulang
        ${match ? 'menghasilkan nilai yang identik dengan input asli.' : 'TIDAK menghasilkan nilai yang sama dengan input asli.'}</div>
        <div style="margin-top:8px; font-family:var(--mono); font-size:12px; color:var(--text-secondary);">
          Input asli&nbsp;&nbsp;&nbsp;: ${DES.binToHex(original)} (${groupBits(original)})<br>
          Hasil round-trip: ${DES.binToHex(restored)} (${groupBits(restored)})
        </div>
      </div>
    `;
  } catch (err) {
    showError(err.message);
  }
});

// ==========================================================
// RENDER FUNCTIONS
// ==========================================================

function renderAll(result, dataNorm, keyNorm) {
  renderOutput(result, dataNorm, keyNorm);
  renderKeySchedule(result.keySchedule);
  renderIP(result);
  renderRounds(result);
  renderFP(result);
}

// ---------- OUTPUT PANEL ----------
function renderOutput(result, dataNorm, keyNorm) {
  const modeNote = $('outputModeNote');
  const labelIn = $('outLabelIn');
  const labelOut = $('outLabelOut');

  if (currentMode === 'encrypt') {
    modeNote.textContent = 'MODE: ENKRIPSI';
    labelIn.textContent = 'Plaintext (Input)';
    labelOut.textContent = 'Ciphertext (Output)';
  } else {
    modeNote.textContent = 'MODE: DEKRIPSI';
    labelIn.textContent = 'Ciphertext (Input)';
    labelOut.textContent = 'Plaintext (Output)';
  }

  $('outInHex').textContent = DES.binToHex(result.input);
  $('outInBin').textContent = groupBits(result.input);
  $('outOutHex').textContent = DES.binToHex(result.finalOutput);
  $('outOutBin').textContent = groupBits(result.finalOutput);
}

// ---------- KEY SCHEDULE ----------
function renderKeySchedule(ks) {
  $('ksInputKey').textContent = fmtBinHex(ks.inputKey);
  $('ksPC1').textContent = fmtBinHex(ks.pc1Output);
  $('ksC0').textContent = fmtBinHex(ks.C[0]);
  $('ksD0').textContent = fmtBinHex(ks.D[0]);

  const tbody = document.querySelector('#ksTable tbody');
  tbody.innerHTML = '';
  for (let i = 0; i < 16; i++) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>K${i + 1}</td>
      <td>${ks.shifts[i]}</td>
      <td class="mono-val">${ks.C[i + 1]}</td>
      <td class="mono-val">${ks.D[i + 1]}</td>
      <td class="mono-val">${groupBits(ks.subKeys[i], 6)}</td>
      <td class="mono-val">${DES.binToHex(ks.subKeys[i])}</td>
    `;
    tbody.appendChild(tr);
  }
}

// ---------- INITIAL PERMUTATION ----------
function renderIP(result) {
  $('ipInput').textContent = fmtBinHex(result.input);
  $('ipOutput').textContent = fmtBinHex(result.ipOutput);
  $('ipL0').textContent = fmtBinHex(result.L[0]);
  $('ipR0').textContent = fmtBinHex(result.R[0]);
}

// ---------- 16 ROUNDS ----------
function renderRounds(result) {
  const container = $('roundsContainer');
  container.innerHTML = '';

  result.rounds.forEach((round, idx) => {
    const card = document.createElement('div');
    card.className = 'round-card';
    if (idx === 0) card.classList.add('open'); // buka round 1 secara default

    const header = document.createElement('div');
    header.className = 'round-card-header';
    header.innerHTML = `
      <div class="rname">Round ${round.roundNumber} &nbsp;<span style="color:var(--text-dim); font-weight:400;">— menggunakan subkunci ${round.subKeyLabel}</span></div>
      <div class="rmeta">L${round.roundNumber} = ${DES.binToHex(round.Lnew)} &nbsp;|&nbsp; R${round.roundNumber} = ${DES.binToHex(round.Rnew)} <span class="chevron">▶</span></div>
    `;
    header.addEventListener('click', () => card.classList.toggle('open'));

    const body = document.createElement('div');
    body.className = 'round-card-body';
    body.innerHTML = renderRoundDetail(round);

    card.appendChild(header);
    card.appendChild(body);
    container.appendChild(card);
  });
}

function renderRoundDetail(round) {
  const f = round.fDetail;

  // S-box lookup table
  let sboxRows = '';
  f.sboxDetails.forEach(sb => {
    sboxRows += `
      <tr>
        <td>S${sb.sbox}</td>
        <td class="mono-val">${sb.input}</td>
        <td>${sb.row}</td>
        <td>${sb.col}</td>
        <td>${sb.value}</td>
        <td class="mono-val">${sb.valueBin}</td>
      </tr>
    `;
  });

  return `
    <div class="flow-step">
      <h4>Input Round ${round.roundNumber}</h4>
      <div class="value-row">
        <div class="value-box">
          <div class="vlabel"><span class="pill">L${round.roundNumber - 1}</span> 32 bit</div>
          <div class="vvalue">${fmtBinHex(round.Lprev)}</div>
        </div>
        <div class="value-box">
          <div class="vlabel"><span class="pill">R${round.roundNumber - 1}</span> 32 bit</div>
          <div class="vvalue">${fmtBinHex(round.Rprev)}</div>
        </div>
      </div>
    </div>

    <div class="flow-step">
      <h4>1. Ekspansi E (R${round.roundNumber - 1}: 32 bit → 48 bit)</h4>
      <div class="value-row">
        <div class="value-box">
          <div class="vlabel">Hasil Ekspansi E(R${round.roundNumber - 1})</div>
          <div class="vvalue">${groupBits(f.expanded, 6)}</div>
        </div>
      </div>
    </div>

    <div class="flow-step">
      <h4>2. XOR dengan Subkunci ${round.subKeyLabel}</h4>
      <div class="value-row">
        <div class="value-box">
          <div class="vlabel">E(R${round.roundNumber - 1})</div>
          <div class="vvalue">${groupBits(f.expanded, 6)}</div>
        </div>
        <div class="value-box">
          <div class="vlabel">${round.subKeyLabel} (48 bit)</div>
          <div class="vvalue">${groupBits(f.K, 6)}</div>
        </div>
      </div>
      <div class="flow-arrow">⊕</div>
      <div class="value-row">
        <div class="value-box">
          <div class="vlabel">Hasil XOR (48 bit, dibagi 8 blok 6-bit untuk S-Box)</div>
          <div class="vvalue">${groupBits(f.xorResult, 6)}</div>
        </div>
      </div>
    </div>

    <div class="flow-step">
      <h4>3. Substitusi S-Box (8 × lookup 6-bit → 4-bit)</h4>
      <div class="table-scroll">
        <table class="kstable">
          <thead>
            <tr><th>S-Box</th><th>Input (6 bit)</th><th>Baris (bit 1&amp;6)</th><th>Kolom (bit 2-5)</th><th>Nilai</th><th>Output (4 bit)</th></tr>
          </thead>
          <tbody>${sboxRows}</tbody>
        </table>
      </div>
      <div class="value-row" style="margin-top:12px;">
        <div class="value-box">
          <div class="vlabel">Gabungan Output S-Box (32 bit)</div>
          <div class="vvalue">${groupBits(f.sboxCombined, 4)}</div>
        </div>
      </div>
    </div>

    <div class="flow-step">
      <h4>4. Permutasi P (32 bit → 32 bit)</h4>
      <div class="value-row">
        <div class="value-box">
          <div class="vlabel">Output P(SBOX) = f(R${round.roundNumber - 1}, ${round.subKeyLabel})</div>
          <div class="vvalue">${fmtBinHex(f.pOutput)}</div>
        </div>
      </div>
    </div>

    <div class="flow-step">
      <h4>5. XOR dengan L${round.roundNumber - 1} &amp; Swap</h4>
      <div class="value-row">
        <div class="value-box">
          <div class="vlabel">L${round.roundNumber - 1}</div>
          <div class="vvalue">${fmtBinHex(round.Lprev)}</div>
        </div>
        <div class="value-box">
          <div class="vlabel">f(R${round.roundNumber - 1}, ${round.subKeyLabel})</div>
          <div class="vvalue">${fmtBinHex(f.pOutput)}</div>
        </div>
      </div>
      <div class="flow-arrow">⊕</div>
      <div class="value-row">
        <div class="value-box">
          <div class="vlabel"><span class="pill">R${round.roundNumber}</span> = L${round.roundNumber - 1} ⊕ f(R${round.roundNumber - 1}, ${round.subKeyLabel})</div>
          <div class="vvalue">${fmtBinHex(round.Rnew)}</div>
        </div>
        <div class="value-box">
          <div class="vlabel"><span class="pill">L${round.roundNumber}</span> = R${round.roundNumber - 1} (hasil swap)</div>
          <div class="vvalue">${fmtBinHex(round.Lnew)}</div>
        </div>
      </div>
    </div>
  `;
}

// ---------- FINAL PERMUTATION ----------
function renderFP(result) {
  $('fpPre').textContent = fmtBinHex(result.preOutput);
  $('fpOutput').textContent = fmtBinHex(result.finalOutput);
}

// ==========================================================
// S-BOX REFERENCE TABLES (static, rendered on load)
// ==========================================================
function renderSboxReference() {
  const container = $('sboxReference');
  container.innerHTML = '';

  DES.TABLES.S_BOX.forEach((sbox, idx) => {
    const card = document.createElement('div');
    card.className = 'sbox-card';

    let html = `<div class="sb-title">S-Box ${idx + 1}</div><table><thead><tr><td class="row-head">R\\C</td>`;
    for (let c = 0; c < 16; c++) html += `<td class="col-head">${c}</td>`;
    html += '</tr></thead><tbody>';

    for (let r = 0; r < 4; r++) {
      html += `<tr><td class="row-head">${r}</td>`;
      for (let c = 0; c < 16; c++) {
        html += `<td>${sbox[r][c]}</td>`;
      }
      html += '</tr>';
    }
    html += '</tbody></table>';
    html += `<div class="sbox-meta">Baris ditentukan oleh <b>bit 1 &amp; 6</b> dari blok 6-bit; kolom oleh <b>bit 2-5</b>.</div>`;

    card.innerHTML = html;
    container.appendChild(card);
  });
}

// ---------- INIT ----------
renderSboxReference();
