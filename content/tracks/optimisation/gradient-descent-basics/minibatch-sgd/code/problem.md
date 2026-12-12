Implement `make_batches(n, batch_size, seed=0)`. It shuffles the indices `0 .. n-1` and cuts them into batches.

Shuffle with `np.random.default_rng(seed).permutation(n)`, then return a list of consecutive slices of `batch_size`. The last batch holds whatever is left.

    batches = make_batches(10, 4, seed=0)
    [len(b) for b in batches]    # [4, 4, 2]

## Constraints

- Every index from 0 to `n - 1` appears exactly once across the batches.
- The same `seed` always gives the same batches.
- Raise `ValueError` if `n` or `batch_size` is not positive.
