## Approach: standardise each token's features

Layer norm normalises across the features of one token, not across the batch. For each vector, subtract its mean, divide by its standard deviation, then apply a learned scale and shift:

```
mean = x.mean(axis=-1, keepdims=True)
var = x.var(axis=-1, keepdims=True)
return (x - mean) / np.sqrt(var + eps) * gamma + beta
```

The last axis is the feature axis, so the same code works for a single vector, a `(T, d)` matrix or a `(B, T, d)` batch.

## Check it on the example

The row [1, 3, 5, 7] has mean 4 and variance 5. The standardised values are `(-3, -1, 1, 3) / sqrt(5)`, which is [-1.342, -0.447, 0.447, 1.342], and `gamma = 1` and `beta = 0` leave them unchanged.

## The constant row

If all features are equal, the variance is 0 and `x - mean` is 0. Thanks to `eps` in the denominator, there is no division by zero, and the result is just `beta`.

## Why not batch norm

Batch statistics depend on the other items in the batch, and are awkward for sequences of different lengths and for one-at-a-time generation. Layer norm uses only the token itself.

## Details that are tested

`gamma` and `beta` must have shape `(x.shape[-1],)`. Use the population variance. Return the same shape as `x` and leave the inputs unchanged.

## Common mistakes

Normalising over the wrong axis. Using the sample variance. Putting `eps` outside the square root.
