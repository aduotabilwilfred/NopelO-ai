## Approach: positions in a sorted list

`sorted(set(text))` gives a stable vocabulary. A dictionary from character to position makes `encode` one lookup per character instead of a search through the list.

```
index = {ch: i for i, ch in enumerate(vocab)}
np.array([index[ch] for ch in text], dtype=int)
```

## Details that are tested

`dtype=int` matters for the empty string: `np.array([])` is a float array, and float arrays cannot index an embedding table.
