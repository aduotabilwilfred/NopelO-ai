Implement `kfold_assign(n, k, seed=0)`. Return an integer array `folds` of length `n` where `folds[i]` is the fold (0 to `k - 1`) that sample `i` is held out in.

1. Make a shuffled order of the sample numbers with `np.random.default_rng(seed).permutation(n)`.
2. Deal the shuffled samples into folds in turn: the sample in shuffled position `j` goes to fold `j % k`. In code, `folds[perm] = np.arange(n) % k`.

Fold sizes then differ by at most one, and the same seed always gives the same result.

    np.bincount(kfold_assign(10, 3))    # [4, 3, 3]

## Constraints

- Raise `ValueError` unless `n` and `k` are integers with `2 <= k <= n`.
- Use a local generator (`default_rng`), not the global random state.
