## Approach: remove the predicted noise, then add a little back

DDPM reverses the noising process one step at a time. The network predicts the noise in `xt`. The mean of the previous, slightly cleaner image is `xt` with that noise taken out, rescaled:

```
alphas = 1 - betas
alpha_bars = np.cumprod(alphas)
mean = (xt - betas[t] / np.sqrt(1 - alpha_bars[t]) * eps_pred) / np.sqrt(alphas[t])
```

For every step except the last, add fresh Gaussian noise `z` with standard deviation `sqrt(betas[t])`, so sampling stays random.

```
if t == 0:
    return mean
return mean + np.sqrt(betas[t]) * z
```

## Check it with one step

Take `betas = [0.19]`, `xt = 1`, `eps_pred = 1`, `t = 0`. Then `alphas = 0.81`, `alpha_bars = 0.81`, and the coefficient is `0.19 / sqrt(0.19)`, about 0.436. So the mean is `(1 - 0.436) / 0.9`, about 0.627. Since `t = 0`, that is returned with no noise added.

## Why no noise at the end

The final step produces the finished image. Adding noise there would just make the output grainy.

## Details that are tested

`betas` must be 1-D, not empty, with every value strictly between 0 and 1. `t` must be an integer in range, with no negative indices. `xt`, `eps_pred` and `z` must share a shape.

## Common mistakes

Taking `alpha_bars[t]` as the cumulative product up to `t - 1`. Using `betas[t]` where `alphas[t]` belongs in the final division. Adding noise at `t = 0`.
