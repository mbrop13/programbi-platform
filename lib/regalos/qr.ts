/**
 * Generador QR ISO/IEC 18004 puro en TypeScript (modo Byte, EC Level M, versiones 1..10).
 * Sin dependencias externas, apto para servidor Node (PDF) y SVG.
 */

const EC_CODEWORDS_M: Record<number, number> = {
  1: 10,
  2: 16,
  3: 26,
  4: 18,
  5: 24,
  6: 16,
  7: 18,
  8: 22,
  9: 22,
  10: 26,
};

const TOTAL_CODEWORDS: Record<number, number> = {
  1: 26,
  2: 44,
  3: 70,
  4: 100,
  5: 134,
  6: 172,
  7: 196,
  8: 242,
  9: 292,
  10: 346,
};

const BLOCK_COUNT_M: Record<number, number> = {
  1: 1,
  2: 1,
  3: 1,
  4: 2,
  5: 2,
  6: 4,
  7: 4,
  8: 4,
  9: 5,
  10: 5,
};

const ALIGNMENT_POSITIONS: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
};

// GF(256) con polinomio x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function chooseVersion(byteLen: number): number {
  for (let v = 1; v <= 10; v++) {
    const total = TOTAL_CODEWORDS[v];
    const ecTotal = EC_CODEWORDS_M[v] * BLOCK_COUNT_M[v];
    const dataCap = total - ecTotal;
    const headerBits = v >= 10 ? 20 : 12;
    const neededBytes = Math.ceil((headerBits + byteLen * 8 + 4) / 8);
    if (neededBytes <= dataCap) return v;
  }
  throw new Error("URL demasiado larga para código QR (máximo versión 10).");
}

function encodeDataBits(bytes: Uint8Array, version: number): Uint8Array {
  const totalCodewords = TOTAL_CODEWORDS[version];
  const ecPerBlock = EC_CODEWORDS_M[version];
  const blocks = BLOCK_COUNT_M[version];
  const dataCodewords = totalCodewords - ecPerBlock * blocks;
  const maxBits = dataCodewords * 8;

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  // Mode: Byte (0100)
  pushBits(0b0100, 4);
  pushBits(bytes.length, version >= 10 ? 16 : 8);
  for (const b of bytes) pushBits(b, 8);

  // Terminator
  const term = Math.min(4, maxBits - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < maxBits) {
    pushBits(padBytes[padIdx % 2], 8);
    padIdx++;
  }

  const out = new Uint8Array(dataCodewords);
  for (let i = 0; i < dataCodewords; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) {
      val = (val << 1) | (bits[i * 8 + b] || 0);
    }
    out[i] = val;
  }
  return out;
}

function buildFinalCodewords(data: Uint8Array, version: number): Uint8Array {
  const numBlocks = BLOCK_COUNT_M[version];
  const ecPerBlock = EC_CODEWORDS_M[version];
  const totalData = data.length;
  const shortLen = Math.floor(totalData / numBlocks);
  const longBlocks = totalData % numBlocks;
  const shortBlocks = numBlocks - longBlocks;

  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;

  for (let b = 0; b < numBlocks; b++) {
    const len = b < shortBlocks ? shortLen : shortLen + 1;
    const block = data.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(block);
    ecBlocks.push(rsComputeEc(block, ecPerBlock));
  }

  const result: number[] = [];
  const maxDataLen = shortLen + (longBlocks > 0 ? 1 : 0);
  for (let i = 0; i < maxDataLen; i++) {
    for (let b = 0; b < numBlocks; b++) {
      if (i < dataBlocks[b].length) result.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < numBlocks; b++) {
      result.push(ecBlocks[b][i]);
    }
  }
  return new Uint8Array(result);
}

function placeFinder(grid: number[][], reserved: boolean[][], r0: number, c0: number) {
  const size = grid.length;
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      reserved[r][c] = true;
      if (dr === -1 || dr === 7 || dc === -1 || dc === 7) {
        grid[r][c] = 0;
      } else if (
        dr === 0 ||
        dr === 6 ||
        dc === 0 ||
        dc === 6 ||
        (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
      ) {
        grid[r][c] = 1;
      } else {
        grid[r][c] = 0;
      }
    }
  }
}

function placeAlignment(grid: number[][], reserved: boolean[][], r0: number, c0: number) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const r = r0 + dr;
      const c = c0 + dc;
      reserved[r][c] = true;
      grid[r][c] =
        Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0) ? 1 : 0;
    }
  }
}

function reserveFormatAndVersion(grid: number[][], reserved: boolean[][], version: number) {
  const size = grid.length;
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = true;
    reserved[size - 1 - i][8] = true;
  }
  // Dark module
  reserved[size - 8][8] = true;
  grid[size - 8][8] = 1;

  if (version >= 7) {
    // Version info 6x3
    const v = version;
    let rem = v << 12;
    const gen = 0x1f25;
    for (let i = 17; i >= 12; i--) {
      if ((rem >> i) & 1) rem ^= gen << (i - 12);
    }
    const bits = (v << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = (bits >> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      reserved[a][b] = true;
      grid[a][b] = bit;
      reserved[b][a] = true;
      grid[b][a] = bit;
    }
  }
}

function applyFormatInfo(grid: number[][], mask: number) {
  const size = grid.length;
  // EC Level M = 00
  const data = (0b00 << 3) | mask;
  let rem = data << 10;
  const gen = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= gen << (i - 10);
  }
  const bits = ((data << 10) | rem) ^ 0x5412;

  for (let i = 0; i <= 5; i++) grid[8][i] = (bits >> (14 - i)) & 1;
  grid[8][7] = (bits >> 8) & 1;
  grid[8][8] = (bits >> 7) & 1;
  grid[7][8] = (bits >> 6) & 1;
  for (let i = 9; i <= 14; i++) grid[14 - i][8] = (bits >> (14 - i)) & 1;

  for (let i = 0; i <= 7; i++) grid[size - 1 - i][8] = (bits >> (14 - i)) & 1;
  for (let i = 8; i <= 14; i++) grid[8][size - 15 + i] = (bits >> (14 - i)) & 1;
}

function maskBit(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function penaltyScore(grid: number[][]): number {
  const n = grid.length;
  let score = 0;
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if (grid[r][c] === grid[r][c - 1]) run++;
      else {
        if (run >= 5) score += run - 2;
        run = 1;
      }
    }
    if (run >= 5) score += run - 2;
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if (grid[r][c] === grid[r - 1][c]) run++;
      else {
        if (run >= 5) score += run - 2;
        run = 1;
      }
    }
    if (run >= 5) score += run - 2;
  }
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = grid[r][c];
      if (grid[r][c + 1] === v && grid[r + 1][c] === v && grid[r + 1][c + 1] === v) {
        score += 3;
      }
    }
  }
  return score;
}

/** Genera una matriz booleana (`true` = módulo oscuro) para un texto/URL UTF-8. */
export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  const size = version * 4 + 17;
  const data = encodeDataBits(bytes, version);
  const codewords = buildFinalCodewords(data, version);

  const baseGrid = Array.from({ length: size }, () => Array<number>(size).fill(0));
  const reserved = Array.from({ length: size }, () => Array<boolean>(size).fill(false));

  placeFinder(baseGrid, reserved, 0, 0);
  placeFinder(baseGrid, reserved, 0, size - 7);
  placeFinder(baseGrid, reserved, size - 7, 0);

  const align = ALIGNMENT_POSITIONS[version] || [];
  for (const r of align) {
    for (const c of align) {
      if (reserved[r][c]) continue;
      placeAlignment(baseGrid, reserved, r, c);
    }
  }

  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    baseGrid[6][i] = i % 2 === 0 ? 1 : 0;
    reserved[i][6] = true;
    baseGrid[i][6] = i % 2 === 0 ? 1 : 0;
  }

  reserveFormatAndVersion(baseGrid, reserved, version);

  // Colocar bits en zigzag
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    const upward = ((size - 1 - col) / 2) % 2 === 0;
    for (let i = 0; i < size; i++) {
      const r = upward ? size - 1 - i : i;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (reserved[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        baseGrid[r][c] = bit;
      }
    }
  }

  let bestGrid = baseGrid;
  let bestScore = Infinity;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseGrid.map((row, r) =>
      row.map((val, c) => (reserved[r][c] ? val : maskBit(mask, r, c) ? val ^ 1 : val))
    );
    applyFormatInfo(candidate, mask);
    const s = penaltyScore(candidate);
    if (s < bestScore) {
      bestScore = s;
      bestGrid = candidate;
    }
  }

  return bestGrid.map((row) => row.map((v) => v === 1));
}

export function qrMatrixToSvg(matrix: boolean[][], pxSize: number = 140): string {
  const n = matrix.length;
  const quiet = 2;
  const total = n + quiet * 2;
  const rects: string[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" fill="#111214"/>`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${pxSize}" height="${pxSize}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#ffffff"/>${rects.join("")}</svg>`;
}
