import csv
from collections.abc import Iterable, Sequence
from io import StringIO

# A cell that starts with one of these runs as a formula when the file is opened in a spreadsheet
FORMULA_STARTS = ("=", "+", "-", "@", "\t", "\r", "\n", "＝", "＋", "－", "＠")


def to_csv(header: Sequence[str], rows: Iterable[Sequence[str]]) -> bytes:
    """Return the file, every cell quoted. The byte order mark makes Excel read `ñ` correctly."""
    buffer = StringIO(newline="")
    writer = csv.writer(buffer, quoting=csv.QUOTE_ALL)
    writer.writerow(header)
    writer.writerows([_as_text(cell) for cell in row] for row in rows)
    return buffer.getvalue().encode("utf-8-sig")


def _as_text(cell: str) -> str:
    return f"'{cell}" if cell.lstrip(" ").startswith(FORMULA_STARTS) else cell
