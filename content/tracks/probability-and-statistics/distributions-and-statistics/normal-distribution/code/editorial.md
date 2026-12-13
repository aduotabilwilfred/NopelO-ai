## Approach: standardise, then apply the bell formula

The normal curve is tallest at its mean and falls away on both sides. First measure how many standard deviations `x` is from the mean, `z = (x - mu) / sigma`, then plug into the formula:

```
z = (x - mu) / sigma
return np.exp(-0.5 * z * z) / (sigma * np.sqrt(2 * np.pi))
```

At x = 0 for the standard normal, `z` is 0, the exponential is 1, and the height is `1 / sqrt(2 pi)`, about 0.3989.

## Check the second example

For x = 2, mu = 2 and sigma = 3, `z` is 0, so the height is `1 / (3 * sqrt(2 pi))`, about 0.1330. A wider curve is lower at its peak, because the same total area is spread over more space.

## Why divide by sigma

The area under the curve must stay 1 whatever the width. Stretching the curve sideways by `sigma` would multiply the area by `sigma`, so the height is divided by `sigma` to compensate.

## Density, not probability

The value is a height, not a probability. A narrow curve can have a height above 1. Probabilities come from the area under the curve between two points.

## Details that are tested

`sigma` must be positive, so raise `ValueError` otherwise. The result has the same shape as `x`, so use NumPy operations that work on scalars and arrays alike.

## Common mistakes

Forgetting to divide by `sigma`. Using `sigma` instead of `sigma²` or the other way round inside the exponent. Leaving out the `sqrt(2 pi)`.
