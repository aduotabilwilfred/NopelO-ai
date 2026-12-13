## Approach: shuffle, then deal the samples into folds like cards

Cross-validation trains on most of the data and tests on a held-out part, then repeats so every sample is held out once. The first job is assigning each sample to a fold.

```
perm = np.random.default_rng(seed).permutation(n)
folds = np.empty(n, dtype=int)
folds[perm] = np.arange(n) % k
```

The shuffled sample in position `j` goes to fold `j % k`, like dealing cards round a table. `folds[perm] = ...` writes the fold number back to each sample's original index.

## Check it on the example

With 10 samples and 3 folds, positions 0 to 9 get folds 0, 1, 2, 0, 1, 2, 0, 1, 2, 0. Fold 0 gets 4 samples and folds 1 and 2 get 3 each: `bincount` gives [4, 3, 3]. Fold sizes never differ by more than one.

## Why shuffle first

If the data is sorted, for example by date or by class, taking consecutive blocks would make each fold very different from the rest. Shuffling mixes them.

## Reproducibility

Use a local generator, `default_rng(seed)`, not the global random state, so the same seed always gives the same folds and other code cannot disturb it.

## Details that are tested

`n` and `k` must be integers with `2 <= k <= n`, otherwise some fold would be empty. Raise `ValueError` for anything else.

## Common mistakes

Assigning `folds[j] = j % k` without the shuffle. Forgetting `folds[perm]` and indexing the wrong way round, which gives a different (though valid-looking) assignment. Seeding the global generator.
