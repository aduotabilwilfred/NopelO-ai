Implement `rms_norm(x, gain, eps=1e-6)`. `x` has shape `(n, d)` (one row per token) and `gain` has shape `(d,)`. For every row:

`out = x / sqrt(mean(x ** 2) + eps) * gain`

The mean is over the `d` features of that row. Do **not** subtract the mean of the row.

    rms_norm(np.array([[3., 4.]]), np.ones(2))    # about [[0.849, 1.131]]

## Constraints

- Raise `ValueError` if `x` is not 2-D or `gain` does not have shape `(d,)`.
- An all-zero row must stay finite (zeros). Do not change the inputs.
