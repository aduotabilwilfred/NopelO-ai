## Approach: the power rule, coefficient by coefficient

A polynomial is stored lowest power first: `[c0, c1, c2]` means `c0 + c1 x + c2 x²`. The power rule sends `c_k x^k` to `k * c_k x^(k-1)`. So drop the constant term and multiply each remaining coefficient by its power:

```
return c[1:] * np.arange(1, c.size)
```

## Check it on the example

[5, 3, 2] is 5 + 3x + 2x². Dropping the 5 leaves [3, 2]. Multiplying by the powers [1, 2] gives [3, 4], which is the slope 3 + 4x.

## Constants

A constant has slope 0. With only one coefficient there is nothing left after dropping it, so return `[0.0]`, as the problem asks, instead of an empty array.

## Details that are tested

Make a float copy with `np.array(coeffs, dtype=float)`, so the caller's list or array is never changed. Raise `ValueError` for an empty or non-1-D input.

## Common mistakes

Multiplying by the index before dropping the first entry, which keeps a stray zero. Using the wrong end of the list as the lowest power. Modifying the input array in place.
