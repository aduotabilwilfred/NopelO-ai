Implement `ddpm_step(xt, t, eps_pred, z, betas)`: one reverse step.

With `alphas = 1 - betas` and `alpha_bars = cumprod(alphas)`:

- `mean = (xt - betas[t] / sqrt(1 - alpha_bars[t]) * eps_pred) / sqrt(alphas[t])`
- if `t == 0` return `mean`
- otherwise return `mean + sqrt(betas[t]) * z`

`xt`, `eps_pred` and `z` share the same shape.

## Constraints

- Raise `ValueError` if the three arrays differ in shape, if `betas` is not a non-empty 1-D array with values strictly between 0 and 1, or if `t` is not an integer in `[0, len(betas))` (negative indices are not valid).
- Return an array of the same shape as `xt`. Do not change the inputs.
