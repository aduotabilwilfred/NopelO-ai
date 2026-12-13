Implement `predict_x0(xt, t, eps_pred, alpha_bars)`:

`x0_hat = (xt - sqrt(1 - alpha_bars[t]) * eps_pred) / sqrt(alpha_bars[t])`

`xt` and `eps_pred` have the same shape; `alpha_bars` is a 1-D array and `t` an integer index.

    predict_x0(np.array([1.4]), 1, np.array([1.0]), np.array([0.9, 0.64, 0.5]))    # [1.0]

## Constraints

- Raise `ValueError` if the shapes differ, if `t` is not an integer in `[0, len(alpha_bars))` (negative indices are not valid), or if `alpha_bars[t] <= 0`.
- Return an array of the same shape as `xt`. Do not change the inputs.
