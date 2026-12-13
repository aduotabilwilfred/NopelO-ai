## Approach: one formula that covers many distances

Take the absolute difference of each pair of entries, raise to the power `p`, add them up, then take the p-th root:

```
d = np.abs(a - b)
return float((d ** p).sum() ** (1.0 / p))
```

With p = 1 this is the Manhattan distance (add the absolute differences). With p = 2 it is the usual straight-line distance. For [0, 0] and [3, -4], p = 1 gives 7 and p = 2 gives 5.

## The infinity case

As p grows, the largest difference dominates. In the limit it is the only one that matters, so `p = np.inf` means the maximum absolute difference. Computing `d ** inf` would give nonsense, so handle it separately:

```
if np.isinf(p):
    return float(d.max())
```

For the same example it returns 4.

## Which p is allowed

For p below 1 the formula is no longer a proper distance, because the triangle inequality fails. The problem requires p of at least 1, so reject smaller values, and reject `nan`, which would pass a plain `p < 1` check by accident.

## Edge cases

Check that both inputs are non-empty 1-D arrays of the same length before computing, and return a Python `float`.

## Common mistakes

Skipping the absolute value, so negative differences cancel positive ones. Forgetting the root, which returns the sum of powers instead of a distance. Treating infinity as a large finite number.
