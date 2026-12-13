Implement `q_sample(x0, t, noise, alpha_bars)`: the noisy version of `x0` at step `t`.

`x_t = sqrt(alpha_bars[t]) * x0 + sqrt(1 - alpha_bars[t]) * noise`

`x0` and `noise` have the same shape (any shape); `alpha_bars` is a 1-D array and `t` an integer index.

    q_sample(np.array([1.0]), 1, np.array([0.0]), np.array([0.9, 0.64, 0.5]))    # [0.8]

## Constraints

- Raise `ValueError` if `x0` and `noise` differ in shape, if `alpha_bars` is not a non-empty 1-D array, or if `t` is not an integer in `[0, len(alpha_bars))` (negative indices are not valid).
- Return an array of the same shape as `x0`. Do not change the inputs.
