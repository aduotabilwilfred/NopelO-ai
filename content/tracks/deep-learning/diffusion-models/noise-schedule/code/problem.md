Implement `noise_schedule(T, beta_start=1e-4, beta_end=0.02)`.

1. `betas` = `T` values spaced evenly from `beta_start` to `beta_end` (both included).
2. `alphas = 1 - betas`.
3. Return `alpha_bars`, the cumulative product of `alphas`, an array of length `T`.

    noise_schedule(3, 0.1, 0.3)    # [0.9, 0.72, 0.504]

## Constraints

- Raise `ValueError` unless `T` is an integer `>= 1` and `0 < beta_start <= beta_end < 1`.
