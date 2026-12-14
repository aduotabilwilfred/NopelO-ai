Implement `sample_negatives(n_items, positives, k, seed=0)`.

Return an integer array of `k` **distinct** item ids in `range(n_items)` that are not in `positives`, drawn uniformly with `np.random.default_rng(seed)`. The same arguments must give the same result.

    sample_negatives(10, [2, 5, 7], 3, seed=0)    # three distinct ids from {0, 1, 3, 4, 6, 8, 9}

## Constraints

- `positives` may contain duplicates. Raise `ValueError` if a positive is outside `range(n_items)`, if `k < 0`, or if `k` is larger than the number of allowed items.
