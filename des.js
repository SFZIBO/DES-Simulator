/* =========================================================
   DES (Data Encryption Standard) - Implementasi Manual
   Seluruh logika diimplementasikan sendiri tanpa library
   ========================================================= */

// ---------- TABEL-TABEL STANDAR DES ----------

// Initial Permutation (IP)
const IP_TABLE = [
  58, 50, 42, 34, 26, 18, 10, 2,
  60, 52, 44, 36, 28, 20, 12, 4,
  62, 54, 46, 38, 30, 22, 14, 6,
  64, 56, 48, 40, 32, 24, 16, 8,
  57, 49, 41, 33, 25, 17, 9, 1,
  59, 51, 43, 35, 27, 19, 11, 3,
  61, 53, 45, 37, 29, 21, 13, 5,
  63, 55, 47, 39, 31, 23, 15, 7
];

// Final Permutation (IP^-1)
const FP_TABLE = [
  40, 8, 48, 16, 56, 24, 64, 32,
  39, 7, 47, 15, 55, 23, 63, 31,
  38, 6, 46, 14, 54, 22, 62, 30,
  37, 5, 45, 13, 53, 21, 61, 29,
  36, 4, 44, 12, 52, 20, 60, 28,
  35, 3, 43, 11, 51, 19, 59, 27,
  34, 2, 42, 10, 50, 18, 58, 26,
  33, 1, 41, 9, 49, 17, 57, 25
];

// Permuted Choice 1 (PC-1) - 64 bit -> 56 bit
const PC1_TABLE = [
  57, 49, 41, 33, 25, 17, 9,
  1, 58, 50, 42, 34, 26, 18,
  10, 2, 59, 51, 43, 35, 27,
  19, 11, 3, 60, 52, 44, 36,
  63, 55, 47, 39, 31, 23, 15,
  7, 62, 54, 46, 38, 30, 22,
  14, 6, 61, 53, 45, 37, 29,
  21, 13, 5, 28, 20, 12, 4
];

// Permuted Choice 2 (PC-2) - 56 bit -> 48 bit
const PC2_TABLE = [
  14, 17, 11, 24, 1, 5,
  3, 28, 15, 6, 21, 10,
  23, 19, 12, 4, 26, 8,
  16, 7, 27, 20, 13, 2,
  41, 52, 31, 37, 47, 55,
  30, 40, 51, 45, 33, 48,
  44, 49, 39, 56, 34, 53,
  46, 42, 50, 36, 29, 32
];

// Jadwal pergeseran kiri (Left Shift) untuk setiap round
const SHIFT_SCHEDULE = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1];

// Expansion table (E) - 32 bit -> 48 bit
const E_TABLE = [
  32, 1, 2, 3, 4, 5,
  4, 5, 6, 7, 8, 9,
  8, 9, 10, 11, 12, 13,
  12, 13, 14, 15, 16, 17,
  16, 17, 18, 19, 20, 21,
  20, 21, 22, 23, 24, 25,
  24, 25, 26, 27, 28, 29,
  28, 29, 30, 31, 32, 1
];

// Permutation P - 32 bit -> 32 bit
const P_TABLE = [
  16, 7, 20, 21,
  29, 12, 28, 17,
  1, 15, 23, 26,
  5, 18, 31, 10,
  2, 8, 24, 14,
  32, 27, 3, 9,
  19, 13, 30, 6,
  22, 11, 4, 25
];

// 8 buah S-Box (masing-masing 4x16)
const S_BOX = [
  // S1
  [
    [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
    [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
    [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
    [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13]
  ],
  // S2
  [
    [15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10],
    [3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5],
    [0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15],
    [13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9]
  ],
  // S3
  [
    [10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8],
    [13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1],
    [13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7],
    [1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12]
  ],
  // S4
  [
    [7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15],
    [13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9],
    [10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4],
    [3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14]
  ],
  // S5
  [
    [2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9],
    [14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6],
    [4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14],
    [11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3]
  ],
  // S6
  [
    [12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11],
    [10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8],
    [9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6],
    [4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13]
  ],
  // S7
  [
    [4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1],
    [13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6],
    [1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2],
    [6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12]
  ],
  // S8
  [
    [13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7],
    [1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2],
    [7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8],
    [2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11]
  ]
];

// ---------- FUNGSI UTILITAS ----------

/**
 * Konversi string hex ke string biner (per karakter -> 4 bit)
 */
function hexToBin(hex) {
  hex = hex.trim().toUpperCase();
  let bin = '';
  for (const ch of hex) {
    const val = parseInt(ch, 16);
    if (isNaN(val)) throw new Error(`Karakter hex tidak valid: ${ch}`);
    bin += val.toString(2).padStart(4, '0');
  }
  return bin;
}

/**
 * Konversi string biner ke string hex
 */
function binToHex(bin) {
  let hex = '';
  // Pad agar kelipatan 4
  let padded = bin;
  while (padded.length % 4 !== 0) padded += '0';
  for (let i = 0; i < padded.length; i += 4) {
    const nibble = padded.substr(i, 4);
    hex += parseInt(nibble, 2).toString(16).toUpperCase();
  }
  return hex;
}

/**
 * Terapkan tabel permutasi pada string biner.
 * table berisi posisi 1-indexed dari bit asal.
 */
function permute(input, table) {
  let output = '';
  for (const pos of table) {
    output += input[pos - 1];
  }
  return output;
}

/**
 * XOR dua string biner dengan panjang sama
 */
function xorBin(a, b) {
  let result = '';
  for (let i = 0; i < a.length; i++) {
    result += (a[i] === b[i]) ? '0' : '1';
  }
  return result;
}

/**
 * Left circular shift pada string biner
 */
function leftShift(bits, n) {
  return bits.substring(n) + bits.substring(0, n);
}

/**
 * Validasi: input harus biner 64 karakter 0/1, atau hex 16 karakter
 * Mengembalikan { binary, hex }
 */
function normalizeInput(value, label) {
  value = value.trim().replace(/\s+/g, '');
  if (value.length === 0) {
    throw new Error(`${label} tidak boleh kosong.`);
  }
  // Cek biner
  if (/^[01]+$/.test(value)) {
    if (value.length !== 64) {
      throw new Error(`${label} dalam biner harus 64 bit (saat ini ${value.length} bit).`);
    }
    return { binary: value, hex: binToHex(value) };
  }
  // Cek hex
  if (/^[0-9a-fA-F]+$/.test(value)) {
    if (value.length !== 16) {
      throw new Error(`${label} dalam hex harus 16 digit (64 bit) (saat ini ${value.length} digit).`);
    }
    const bin = hexToBin(value);
    return { binary: bin, hex: value.toUpperCase() };
  }
  throw new Error(`${label} harus berupa biner 64-bit (hanya 0/1) atau hex 16 digit (0-9, A-F).`);
}

// ---------- KEY SCHEDULE ----------

/**
 * Bangkitkan 16 subkunci dari kunci 64-bit.
 * Mengembalikan objek detail proses untuk visualisasi.
 */
function generateKeySchedule(keyBinary) {
  const steps = {
    inputKey: keyBinary,
    pc1Output: '',
    C: [],   // C0..C16
    D: [],   // D0..D16
    shifts: [],
    subKeys: [] // K1..K16 (48-bit)
  };

  // PC-1: 64 -> 56 bit
  const pc1 = permute(keyBinary, PC1_TABLE);
  steps.pc1Output = pc1;

  // Bagi menjadi C0 (28 bit kiri) dan D0 (28 bit kanan)
  let C = pc1.substring(0, 28);
  let D = pc1.substring(28, 56);
  steps.C.push(C);
  steps.D.push(D);

  for (let round = 1; round <= 16; round++) {
    const shiftAmount = SHIFT_SCHEDULE[round - 1];
    C = leftShift(C, shiftAmount);
    D = leftShift(D, shiftAmount);
    steps.C.push(C);
    steps.D.push(D);
    steps.shifts.push(shiftAmount);

    const CD = C + D; // 56 bit
    const Ki = permute(CD, PC2_TABLE); // PC-2: 56 -> 48
    steps.subKeys.push(Ki);
  }

  return steps;
}

// ---------- F-FUNCTION (FEISTEL) ----------

/**
 * Hitung F-function untuk satu round.
 * Mengembalikan detail tiap langkah untuk visualisasi.
 */
function feistelFunction(R, K) {
  const detail = {
    R: R,
    expanded: '',
    K: K,
    xorResult: '',
    sboxInputs: [],   // 8 x 6-bit
    sboxOutputs: [],  // 8 x 4-bit
    sboxDetails: [],  // {row, col, value}
    pOutput: ''
  };

  // Ekspansi E: 32 -> 48 bit
  const expanded = permute(R, E_TABLE);
  detail.expanded = expanded;

  // XOR dengan subkunci
  const xored = xorBin(expanded, K);
  detail.xorResult = xored;

  // Bagi menjadi 8 blok 6-bit, lookup S-Box
  let sboxOutputCombined = '';
  for (let i = 0; i < 8; i++) {
    const block = xored.substr(i * 6, 6);
    detail.sboxInputs.push(block);

    const rowBits = block[0] + block[5]; // bit 1 dan 6
    const colBits = block.substring(1, 5); // bit 2-5
    const row = parseInt(rowBits, 2);
    const col = parseInt(colBits, 2);
    const value = S_BOX[i][row][col];
    const valueBin = value.toString(2).padStart(4, '0');

    detail.sboxOutputs.push(valueBin);
    detail.sboxDetails.push({ sbox: i + 1, input: block, row, col, value, valueBin });
    sboxOutputCombined += valueBin;
  }

  // Permutasi P: 32 -> 32 bit
  const pOut = permute(sboxOutputCombined, P_TABLE);
  detail.pOutput = pOut;
  detail.sboxCombined = sboxOutputCombined;

  return detail;
}

// ---------- PROSES UTAMA ENKRIPSI/DEKRIPSI ----------

/**
 * Jalankan DES (enkripsi atau dekripsi).
 * mode: 'encrypt' | 'decrypt'
 * Mengembalikan objek lengkap berisi semua langkah untuk visualisasi.
 */
function runDES(inputBinary, keyBinary, mode) {
  const result = {
    mode,
    input: inputBinary,
    key: keyBinary,
    keySchedule: null,
    ipOutput: '',
    L: [], // L0..L16
    R: [], // R0..R16
    rounds: [], // detail tiap round
    preOutput: '',
    finalOutput: ''
  };

  // 1. Key Schedule
  const ks = generateKeySchedule(keyBinary);
  result.keySchedule = ks;

  // Untuk dekripsi, urutan subkunci dibalik (K16 -> K1)
  const subKeys = mode === 'decrypt'
    ? [...ks.subKeys].slice().reverse()
    : ks.subKeys;

  // 2. Initial Permutation
  const ip = permute(inputBinary, IP_TABLE);
  result.ipOutput = ip;

  let L = ip.substring(0, 32);
  let R = ip.substring(32, 64);
  result.L.push(L);
  result.R.push(R);

  // 3. 16 Round Feistel
  for (let i = 0; i < 16; i++) {
    const K = subKeys[i];
    const fDetail = feistelFunction(R, K);
    const newR = xorBin(L, fDetail.pOutput);
    const newL = R;

    result.rounds.push({
      roundNumber: i + 1,
      subKeyUsed: K,
      subKeyLabel: mode === 'decrypt' ? `K${16 - i}` : `K${i + 1}`,
      Lprev: L,
      Rprev: R,
      fDetail: fDetail,
      Lnew: newL,
      Rnew: newR
    });

    L = newL;
    R = newR;
    result.L.push(L);
    result.R.push(R);
  }

  // 4. Swap terakhir (gabung R16+L16, BUKAN L16+R16) -- karena swap di round 16 dibatalkan
  const preOutput = R + L; // setelah round 16, L dan R sudah berisi nilai baru; gabungkan R16L16
  result.preOutput = preOutput;

  // 5. Final Permutation (IP^-1)
  const finalOutput = permute(preOutput, FP_TABLE);
  result.finalOutput = finalOutput;

  return result;
}

// Export untuk digunakan oleh app.js (browser global)
window.DES = {
  hexToBin,
  binToHex,
  permute,
  xorBin,
  leftShift,
  normalizeInput,
  generateKeySchedule,
  feistelFunction,
  runDES,
  TABLES: {
    IP_TABLE, FP_TABLE, PC1_TABLE, PC2_TABLE, SHIFT_SCHEDULE,
    E_TABLE, P_TABLE, S_BOX
  }
};
