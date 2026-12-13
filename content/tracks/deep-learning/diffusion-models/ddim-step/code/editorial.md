## Approach: guess the clean image, then re-noise it to the previous level

DDIM walks backwards through the noise levels without adding fresh randomness. Each step has two parts. First, use the predicted noise to estimate the clean image `x0_hat`. Then rebuild an image at the previous, slightly less noisy level from that estimate and the same predicted noise.

```
a = alpha_bars[t]
a_prev = alpha_bars[t - 1] if t > 0 else 1.0
x0_hat = (xt - np.sqrt(1 - a) * eps_pred) / np.sqrt(a)
return np.sqrt(a_prev) * x0_hat + np.sqrt(1 - a_prev) * eps_pred
```

## Check it on the example

With `alpha_bars = [0.9, 0.64]`, `t = 1` and a predicted noise of 0: `a = 0.64` and `a_prev = 0.9`. The clean estimate is 0.8 / 0.8 = 1. The result is `sqrt(0.9) * 1 + 0`, which is 0.9487.

## At t = 0

There is no earlier level. Use `a_prev = 1.0`, which means no noise at all, so the result is just `x0_hat`. Guard the lookup so `t = 0` does not wrap round to the last index.

## Details that are tested

`t` must be an integer in `[0, len(alpha_bars))`, and negative indices are not valid. `alpha_bars` must be positive, because you divide by its square root. `xt` and `eps_pred` must share a shape.

## Why it is deterministic

DDPM adds a random `z` at each step. DDIM does not, so the same starting noise always gives the same image, and you can skip steps to sample faster.

## Common mistakes

Using `alpha_bars[t + 1]` instead of the previous level. Letting `t - 1` equal `-1`, which silently reads the last value. Forgetting to divide by `sqrt(a)`.
