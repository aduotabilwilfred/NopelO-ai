## Approach: random starts, two slices

There are `len(data) - block` valid starts. `rng.integers(0, len(data) - block)` leaves out its upper end, so it draws exactly 0 to `len(data) - block - 1`.

```
starts = rng.integers(0, len(data) - block, size=batch_size)
x = np.stack([data[s:s + block] for s in starts])
y = np.stack([data[s + 1:s + block + 1] for s in starts])
```

## The off-by-one that is tested

Allowing one more start gives a target row that is one token short. Allowing one fewer means the end of your text is never learned.
