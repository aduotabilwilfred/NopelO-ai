Implement two functions that bracket multi-head attention.

`split_heads(x, n_heads)` takes `x` of shape `(T, d)` and returns shape `(n_heads, T, d // n_heads)`. Head `i` holds columns `i * dh .. (i + 1) * dh - 1` of every row, where `dh = d // n_heads`.

`merge_heads(h)` takes shape `(n_heads, T, dh)` and returns `(T, n_heads * dh)`, undoing the split.

    x = np.arange(8.0).reshape(1, 8)
    split_heads(x, 2)    # [[[0, 1, 2, 3]], [[4, 5, 6, 7]]]
    merge_heads(split_heads(x, 2))   # equals x

## Constraints

- Raise `ValueError` if `x` is not 2-D, if `n_heads < 1`, or if `d` is not divisible by `n_heads`. `merge_heads` raises `ValueError` if its input is not 3-D.
- Return new arrays and do not change the inputs.
