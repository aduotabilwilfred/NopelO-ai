## Approach: square, add, square root, but scale first

The length of a vector is the square root of the sum of its squared entries. The plain version is one line:

```
np.sqrt(np.sum(v * v))
```

It works for [3, 4] and fails for [3e200, 4e200]: squaring 3e200 gives 9e400, which is bigger than the largest float, so NumPy returns `inf` even though the true answer, 5e200, fits easily.

## The fix: divide by the biggest entry first

Find the largest absolute value, call it `scale`, and divide every entry by it. Now every entry is between -1 and 1, so the squares cannot overflow. Take the length of that small vector, then multiply by `scale` to put the size back:

```
scale = np.max(np.abs(v))
return float(scale * np.sqrt(np.sum((v / scale) ** 2)))
```

For [3e200, 4e200] the scale is 4e200, the scaled vector is [0.75, 1], its length is 1.25, and 4e200 times 1.25 is 5e200.

## Edge cases

An empty vector has length 0, and `np.max` would fail on it, so return early. A vector of all zeros makes `scale` zero, and dividing by it gives `nan`, so return 0.0 for that too. Reject anything that is not 1-D before computing.

## Common mistakes

Using `np.sum(v ** 2)` directly and trusting it for huge or tiny entries. Tiny entries have the opposite problem: squaring 1e-200 underflows to zero, and the same scaling trick fixes that as well.
