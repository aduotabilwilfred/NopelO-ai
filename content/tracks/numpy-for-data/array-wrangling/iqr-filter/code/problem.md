Implement `iqr_filter(x)`: return the values of the 1-D array `x` that lie inside Tukey's fences, in their original order.

- `q1, q3 = np.percentile(x, [25, 75])` and `iqr = q3 - q1`
- keep `x` where `q1 - 1.5 * iqr <= x <= q3 + 1.5 * iqr` (the fences themselves are kept)

    iqr_filter(np.array([1., 2., 3., 4., 100.]))    # [1., 2., 3., 4.]

## Constraints

- Raise `ValueError` if `x` is not a non-empty 1-D array of finite numbers.
- Do not change the input.
