## Approach: undo the noising formula for the clean image

The forward process says `x_t = sqrt(a) * x0 + sqrt(1 - a) * noise`. If the network predicts the noise, you can solve for `x0`:

```
a = alpha_bars[t]
return (xt - np.sqrt(1 - a) * eps_pred) / np.sqrt(a)
```

Subtract the noise part, then divide out the signal's scale.

## Check it on the example

With `alpha_bars = [0.9, 0.64, 0.5]`, `t = 1`, `xt = 1.4` and predicted noise 1: `sqrt(1 - 0.64) = 0.6`, so the numerator is 1.4 - 0.6 = 0.8, and dividing by `sqrt(0.64) = 0.8` gives 1.0.

## Why it is useful

This is the model's best guess at the finished image at any step. Some samplers, including DDIM, use it directly, and many models clip it into a valid pixel range at each step to keep sampling stable.

## Details that are tested

`xt` and `eps_pred` must have the same shape. `t` must be an integer in range, with no negative indices. Raise `ValueError` if `alpha_bars[t]` is not positive, since you divide by its square root.

## Accuracy at high noise

When `a` is near 0, you divide by a tiny number, so small errors in the predicted noise become large errors in `x0_hat`. That is why early (very noisy) estimates look blurry.

## Common mistakes

Dividing by `a` instead of `sqrt(a)`. Using `1 - a` without the square root. Forgetting that the formula assumes the noise prediction is for the same `t`.
