## Approach: scale standard-normal numbers by a size that depends on the layer

If the starting weights are too large, activations blow up as they pass through layers. If they are too small, they shrink to nothing. Good initialisation picks a standard deviation that keeps the signal's size steady. You are given standard-normal numbers `z`, so the result is exact and needs no random seed:

```
return z * std
```

## The three schemes

- `he`: `std = sqrt(2 / fan_in)`. Made for ReLU, which zeroes half its inputs, so the weights need twice the variance.
- `xavier`: `std = sqrt(2 / (fan_in + fan_out))`. Balances the forward and backward signal, suited to tanh and sigmoid.
- `lecun`: `std = sqrt(1 / fan_in)`. Keeps variance steady for a linear unit, used with SELU.

## Check it on the example

With `fan_in = 8`, the He standard deviation is `sqrt(2 / 8) = 0.5`. Every `z` is 2, so every weight is 1.0.

## Details that are tested

`z` must have shape `(fan_in, fan_out)`, and both sizes must be at least 1. Raise `ValueError` for an unknown scheme. Return a new array and leave `z` untouched.

## Common mistakes

Using `fan_out` for He. Using the variance where the standard deviation belongs, which skips the square root. Multiplying by `std` twice.
