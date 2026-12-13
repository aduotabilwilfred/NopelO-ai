## Approach: jump straight to any noise level

Adding noise a little at a time gives a neat result: the image at step `t` is just a blend of the original and one draw of pure noise, mixed according to `alpha_bars[t]`.

```
a = alpha_bars[t]
return np.sqrt(a) * x0 + np.sqrt(1 - a) * noise
```

You never have to run `t` steps to train the network. Pick a random `t`, make `x_t` in one line, and ask the network to predict the noise.

## Check it on the example

With `alpha_bars = [0.9, 0.64, 0.5]`, `t = 1`, `x0 = 1` and noise 0, the result is `sqrt(0.64) * 1 = 0.8`.

## What alpha_bar means

It is the share of the original signal that is left. Near 1 the image is almost untouched. Near 0 it is almost entirely noise. The two square roots mean the total variance stays close to 1 when the data and noise both have variance 1.

## Details that are tested

`x0` and `noise` can have any shape, as long as they match. `alpha_bars` is a non-empty 1-D array. `t` is an integer index in range, with no negative values. Return a new array and leave the inputs alone.

## Common mistakes

Using `a` where `sqrt(a)` belongs. Mixing the weights, so the signal and noise do not add up. Indexing with a float `t`.
