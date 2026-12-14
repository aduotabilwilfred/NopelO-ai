## Approach: remove the positives, then draw without replacement

Build the list of allowed items first, so a positive can never be drawn. Then use a seeded generator and `replace=False`.

```
allowed = np.setdiff1d(np.arange(n_items), pos)
rng = np.random.default_rng(seed)
return rng.choice(allowed, size=k, replace=False)
```

## Check it on the example

With 10 items and positives {2, 5, 7}, the allowed set is {0, 1, 3, 4, 6, 8, 9}. Three distinct ids are drawn from it.

## Details that are tested

Asking for every allowed item returns each exactly once. The same seed gives the same ids. Duplicates in `positives` are fine. Out-of-range positives, negative `k` or too large a `k` raise `ValueError`.

## Common mistakes

Sampling from all items and hoping to miss positives. Using `replace=True`. Creating the generator without a seed.
