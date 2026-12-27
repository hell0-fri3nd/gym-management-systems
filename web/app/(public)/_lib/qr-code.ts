const MAX_FIELD = 255;
const FIELD_POLYNOMIAL = 0x11d;
const FORMAT_GENERATOR = 0x537;
const FORMAT_MASK = 0x5412;
const MASK_COUNT = 8;

const VERSIONS = [
  { version: 1, blocks: 1, dataPerBlock: 16, checkPerBlock: 10 },
  { version: 2, blocks: 1, dataPerBlock: 28, checkPerBlock: 16 },
  { version: 3, blocks: 1, dataPerBlock: 44, checkPerBlock: 26 },
  { version: 4, blocks: 2, dataPerBlock: 32, checkPerBlock: 18 },
  { version: 5, blocks: 2, dataPerBlock: 43, checkPerBlock: 24 },
  { version: 6, blocks: 4, dataPerBlock: 27, checkPerBlock: 16 },
] as const;

type QrVersion = (typeof VERSIONS)[number];

type Grid = (boolean | null)[][];

const range = (length: number) => Array.from({ length }, (_, index) => index);

const multiply = (first: number, second: number): number => {
  let product = 0;

  for (let bit = 7; bit >= 0; bit -= 1) {
    product = (product << 1) ^ ((product >>> 7) * FIELD_POLYNOMIAL);
    product ^= ((second >>> bit) & 1) * first;
  }

  return product & MAX_FIELD;
};

const createGenerator = (degree: number): number[] => {
  let coefficients = [...range(degree - 1).map(() => 0), 1];
  let root = 1;

  for (let step = 0; step < degree; step += 1) {
    const current = coefficients;
    const factor = root;
    coefficients = current.map((value, index) => multiply(value, factor) ^ (current[index + 1] ?? 0));
    root = multiply(root, 2);
  }

  return coefficients;
};

const createCheckBytes = (data: readonly number[], count: number): number[] => {
  const generator = createGenerator(count);

  return data.reduce<number[]>(
    (rest, byte) => {
      const factor = byte ^ (rest[0] ?? 0);

      return generator.map((value, index) => (rest[index + 1] ?? 0) ^ multiply(value, factor));
    },
    range(count).map(() => 0),
  );
};

const toBits = (value: number, length: number) => range(length).map((index) => (value >>> (length - 1 - index)) & 1);

const chooseVersion = (byteCount: number): QrVersion => {
  const found = VERSIONS.find(({ blocks, dataPerBlock }) => byteCount + 2 <= blocks * dataPerBlock);

  if (!found) throw new Error('This address is too long for the gym QR.');

  return found;
};

const createDataBytes = (bytes: readonly number[], size: number): number[] => {
  const bits = [...toBits(0b0100, 4), ...toBits(bytes.length, 8), ...bytes.flatMap((byte) => toBits(byte, 8)), 0, 0, 0, 0];
  const filled = range(bits.length / 8).map((index) =>
    bits.slice(index * 8, index * 8 + 8).reduce((value, bit) => value * 2 + bit, 0),
  );

  return [...filled, ...range(size - filled.length).map((index) => (index % 2 === 0 ? 0xec : 0x11))];
};

const createCodewords = (text: string, { blocks, dataPerBlock, checkPerBlock }: QrVersion): number[] => {
  const data = createDataBytes([...new TextEncoder().encode(text)], blocks * dataPerBlock);
  const dataBlocks = range(blocks).map((index) => data.slice(index * dataPerBlock, (index + 1) * dataPerBlock));
  const checkBlocks = dataBlocks.map((block) => createCheckBytes(block, checkPerBlock));
  const interleave = (parts: number[][], length: number) =>
    range(length).flatMap((index) => parts.map((part) => part[index] ?? 0));

  return [...interleave(dataBlocks, dataPerBlock), ...interleave(checkBlocks, checkPerBlock)];
};

const createSetter = (grid: Grid) => (x: number, y: number, isDark: boolean) => {
  const row = grid[y];

  if (row && x >= 0 && x < row.length) row[x] = isDark;
};

const drawPatterns = (grid: Grid, version: number) => {
  const size = grid.length;
  const set = createSetter(grid);
  const drawSquare = (centerX: number, centerY: number, reach: number, lightRings: readonly number[]) =>
    range(reach * 2 + 1).forEach((row) =>
      range(reach * 2 + 1).forEach((column) => {
        const ring = Math.max(Math.abs(column - reach), Math.abs(row - reach));
        set(centerX + column - reach, centerY + row - reach, !lightRings.includes(ring));
      }),
    );

  range(size).forEach((index) => {
    set(6, index, index % 2 === 0);
    set(index, 6, index % 2 === 0);
  });
  drawSquare(3, 3, 4, [2, 4]);
  drawSquare(size - 4, 3, 4, [2, 4]);
  drawSquare(3, size - 4, 4, [2, 4]);
  if (version > 1) drawSquare(size - 7, size - 7, 2, [1]);
};

const drawFormat = (grid: Grid, mask: number) => {
  const size = grid.length;
  const set = createSetter(grid);
  const remainder = range(10).reduce((value) => (value << 1) ^ ((value >>> 9) * FORMAT_GENERATOR), mask);
  const format = ((mask << 10) | remainder) ^ FORMAT_MASK;
  const isDark = (bit: number) => ((format >>> bit) & 1) === 1;

  range(6).forEach((bit) => set(8, bit, isDark(bit)));
  set(8, 7, isDark(6));
  set(8, 8, isDark(7));
  set(7, 8, isDark(8));
  range(6).forEach((index) => set(5 - index, 8, isDark(index + 9)));
  range(8).forEach((bit) => set(size - 1 - bit, 8, isDark(bit)));
  range(7).forEach((index) => set(8, size - 7 + index, isDark(index + 8)));
  set(8, size - 8, true);
};

const isMasked = (mask: number, x: number, y: number): boolean => {
  const rules = [
    (x + y) % 2,
    y % 2,
    x % 3,
    (x + y) % 3,
    (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
    ((x * y) % 2) + ((x * y) % 3),
    (((x * y) % 2) + ((x * y) % 3)) % 2,
    (((x + y) % 2) + ((x * y) % 3)) % 2,
  ];

  return rules[mask] === 0;
};

const drawData = (grid: Grid, codewords: number[], mask: number) => {
  const size = grid.length;
  const set = createSetter(grid);
  const bits = codewords.flatMap((codeword) => toBits(codeword, 8));
  const columns = range((size - 1) / 2).map((pair) => size - 1 - pair * 2 - (pair * 2 >= size - 7 ? 1 : 0));
  let position = 0;

  columns.forEach((right, pair) =>
    range(size).forEach((step) => {
      const y = pair % 2 === 0 ? size - 1 - step : step;

      [right, right - 1].forEach((x) => {
        if (grid[y]?.[x] !== null) return;

        set(x, y, (bits[position] === 1) !== isMasked(mask, x, y));
        position += 1;
      });
    }),
  );
};

const countSolidSquares = (grid: Grid) =>
  range(grid.length - 1).reduce(
    (total, y) =>
      total +
      range(grid.length - 1).filter((x) => {
        const corner = grid[y]?.[x];

        return corner === grid[y]?.[x + 1] && corner === grid[y + 1]?.[x] && corner === grid[y + 1]?.[x + 1];
      }).length,
    0,
  );

export const createQrCode = (text: string): boolean[][] => {
  const version = chooseVersion(new TextEncoder().encode(text).length);
  const size = version.version * 4 + 17;
  const codewords = createCodewords(text, version);
  const grids = range(MASK_COUNT).map((mask) => {
    const grid: Grid = range(size).map(() => range(size).map(() => null));

    drawPatterns(grid, version.version);
    drawFormat(grid, mask);
    drawData(grid, codewords, mask);

    return { grid, score: countSolidSquares(grid) };
  });
  const best = grids.reduce((found, next) => (next.score < found.score ? next : found));

  return best.grid.map((row) => row.map((isDark) => isDark === true));
};
