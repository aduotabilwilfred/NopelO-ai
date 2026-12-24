Write `get_batch(data, block, batch_size, rng)`.

- `data` is a 1-D array of token ids and `rng` is a `np.random.Generator`.
- Pick `batch_size` random start positions `s` and return `(x, y)`, both of shape `(batch_size, block)`, where each row is `data[s : s + block]` and `data[s + 1 : s + block + 1]`.

## Constraints

- Every valid start, from 0 to `len(data) - block - 1` inclusive, must be possible.
- Raise `ValueError` when `len(data) < block + 1`.
