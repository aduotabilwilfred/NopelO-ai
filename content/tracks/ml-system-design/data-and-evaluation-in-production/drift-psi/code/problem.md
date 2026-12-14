Implement `psi(expected, actual, bins=10)`.

- Make bin edges from the quantiles of `expected` at `np.linspace(0, 1, bins + 1)`. Keep only the distinct inner edges (drop the first and last values and duplicates), then add `-inf` and `+inf` as the outer edges.
- `e` and `a` are the shares of `expected` and `actual` in each bin. A value on an edge goes to the **upper** bin (bins are `[low, high)`, the last one is `[low, inf)`).
- Floor every share at `1e-4`.
- Return `sum((a - e) * log(a / e))` as a float.

    psi(x, x)    # 0.0 (the same data)

## Constraints

- Both inputs must be non-empty 1-D arrays and `bins >= 2`. Raise `ValueError` otherwise.
