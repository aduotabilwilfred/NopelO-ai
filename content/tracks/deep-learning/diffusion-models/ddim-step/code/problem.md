Implement `ddim_step(xt, t, eps_pred, alpha_bars)`.

1. `a = alpha_bars[t]`, and `a_prev = alpha_bars[t - 1]` if `t > 0`, else `1.0`.
2. `x0_hat = (xt - sqrt(1 - a) * eps_pred) / sqrt(a)`
3. return `sqrt(a_prev) * x0_hat + sqrt(1 - a_prev) * eps_pred`

    ddim_step(np.array([0.8]), 1, np.array([0.]), np.array([0.9, 0.64]))    # [0.9487]

## Constraints

- Raise `ValueError` if `xt` and `eps_pred` differ in shape, if `alpha_bars` is not a positive non-empty 1-D array, or if `t` is not an integer in `[0, len(alpha_bars))` (negative indices are not valid).
- Do not change the inputs.
