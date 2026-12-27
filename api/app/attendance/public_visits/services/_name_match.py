import unicodedata


def is_same_name(typed: str, saved: str) -> bool:
    """Say whether two names are the same, whatever their capitals, accents and spaces."""
    return _simplify(typed) == _simplify(saved)


def _simplify(name: str) -> str:
    letters = unicodedata.normalize("NFKD", name)
    plain = "".join(letter for letter in letters if not unicodedata.combining(letter))
    return " ".join(plain.casefold().split())
