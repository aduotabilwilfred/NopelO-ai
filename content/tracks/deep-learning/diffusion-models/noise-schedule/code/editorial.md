## Approach: spread the betas, then multiply the keep-fractions together

A diffusion model adds a little noise at each of `T` steps. `beta` is how much noise a step adds, `alpha = 1 - beta` is how much of the signal it keeps, and `alpha_bar` is how much of the original is left after all steps so far: the running product of the alphas.

```
betas = np.linspace(beta_start, beta_end, T)
alphas = 1 - betas
return np.cumprod(alphas)
```

## Check it on the example

With `T = 3` from 0.1 to 0.3: the betas are 0.1, 0.2, 0.3, so the alphas are 0.9, 0.8, 0.7. The running products are 0.9, 0.9 * 0.8 = 0.72, and 0.72 * 0.7 = 0.504.

## What to expect

`alpha_bars` falls steadily from just under 1 towards 0. With the usual values (1e-4 to 0.02 over 1000 steps) it ends tiny, so the last image is almost pure noise, which is what lets you start sampling from random noise.

## Details that are tested

`linspace` includes both endpoints. `T` must be an integer of at least 1, and `0 < beta_start <= beta_end < 1`. Raise `ValueError` otherwise.

## Common mistakes

Using `np.cumsum` instead of `np.cumprod`. Forgetting that the result has length `T`, not `T + 1`. Leaving out the end value in the spacing.
