## Approach: shuffle once, then cut into slices

Stochastic gradient descent trains on small random batches rather than the whole dataset. To visit every example once per epoch in random order, shuffle the indices and slice them:

```
order = np.random.default_rng(seed).permutation(n)
return [order[i:i + batch_size] for i in range(0, n, batch_size)]
```

## Check it on the example

With 10 items and batch size 4, the slices start at 0, 4 and 8. The last slice has only 2 left, so the batch sizes are [4, 4, 2].

## Why a fixed seed

The same `seed` always gives the same shuffle, so a run can be reproduced exactly. `default_rng` is NumPy's modern generator, and using it as specified makes your batches match the expected ones.

## What the guarantees are

Every index from 0 to `n - 1` appears exactly once across the batches, because they are consecutive slices of one permutation. No example is skipped or repeated within an epoch.

## Why batches at all

A full-dataset gradient is expensive and, for big data, unnecessary. A small batch gives a noisy but cheap estimate, and many cheap noisy steps usually beat a few exact ones.

## Details that are tested

Raise `ValueError` if `n` or `batch_size` is not positive. The final batch holds whatever is left and may be smaller.

## Common mistakes

Dropping the last short batch. Reshuffling inside the loop, so indices repeat. Using the legacy `np.random.seed`, which gives different numbers.
