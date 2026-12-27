const QR_SIZE = 25;
const FINDER_SIZE = 7;
const FINDER_ORIGINS = [
  { row: 0, column: 0 },
  { row: 0, column: QR_SIZE - FINDER_SIZE },
  { row: QR_SIZE - FINDER_SIZE, column: 0 },
] as const;

const isFinderModuleFilled = (distance: number) => distance <= 1 || distance === 3;

const isPatternModuleFilled = (row: number, column: number) => {
  const seed = Math.imul(row * QR_SIZE + column + 1, 2654435761);
  const mixed = Math.imul(seed ^ (seed >>> 15), 2246822519);

  return ((mixed ^ (mixed >>> 13)) >>> 0) % 100 < 48;
};

const isModuleFilled = (row: number, column: number) => {
  const finderDistances = FINDER_ORIGINS.map((origin) =>
    Math.max(Math.abs(row - origin.row - 3), Math.abs(column - origin.column - 3)),
  );
  const finderDistance = Math.min(...finderDistances);

  if (finderDistance <= 4) return isFinderModuleFilled(finderDistance);

  return isPatternModuleFilled(row, column);
};

const SAMPLE_QR_PATH = Array.from({ length: QR_SIZE * QR_SIZE }, (_, index) => ({
  row: Math.floor(index / QR_SIZE),
  column: index % QR_SIZE,
}))
  .filter(({ row, column }) => isModuleFilled(row, column))
  .map(({ row, column }) => `M${column} ${row}h1v1h-1z`)
  .join('');

const CustomGymQr = () => (
  <figure className="dark flex w-full max-w-sm flex-col gap-3">
    <div className="rounded-2xl bg-foreground p-8 md:p-10">
      <svg
        viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
        role="img"
        aria-label="Sample QR code. It does not open the check-in page yet."
        shapeRendering="crispEdges"
        className="w-full fill-background"
      >
        <path d={SAMPLE_QR_PATH} />
      </svg>
    </div>
    <figcaption className="text-center text-sm text-muted-foreground">Sample code. It does not scan yet.</figcaption>
  </figure>
);

export default CustomGymQr;
