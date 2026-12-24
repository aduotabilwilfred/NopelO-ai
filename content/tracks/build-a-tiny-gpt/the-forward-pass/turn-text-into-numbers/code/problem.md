Write three functions.

- `build_vocab(text)` returns a sorted list of the distinct characters in `text`.
- `encode(text, vocab)` returns a 1-D NumPy integer array: the index of each character in `vocab`.
- `decode(ids, vocab)` returns the string for a list or array of ids.

## Constraints

- `encode` raises `ValueError` for a character that is not in `vocab`.
- `encode("", vocab)` returns an empty integer array.
