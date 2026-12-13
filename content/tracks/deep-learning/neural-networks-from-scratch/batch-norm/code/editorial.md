## Approach: standardise each column over the batch, then rescale

Batch normalisation keeps each feature's values well-behaved during training. For every column it subtracts the batch mean and divides by the batch standard deviation, then applies a learned scale `gamma` and shift `beta`:

```
mean = X.mean(axis=0)
var = X.var(axis=0)                       # population variance, divides by n
xhat = (X - mean) / np.sqrt(var + eps)
out = gamma * xhat + beta
```

## Check it on the example

The column [1, 3] has mean 2 and variance 1. The standardised values are about -1 and +1. With `gamma = 2` and `beta = 1` they become 2 * (-1) + 1 = -1 and 2 * 1 + 1 = 3.

## Why eps

A column that never changes has variance 0. Without `eps` you would divide by zero and get `nan`. With `eps = 1e-5`, `X - mean` is 0 anyway, so the output is exactly `beta`, as required.

## Details that are tested

Return the mean and variance with the output; they are used to keep running averages for inference. Use the population variance, which NumPy's `var` computes by default. Raise `ValueError` unless `X` is 2-D and `gamma` and `beta` have shape `(d,)`.

## Where it fits

Normalising stabilises the scale of each layer's inputs, which lets you train with larger learning rates.

## Common mistakes

Normalising across features instead of across the batch. Using the sample variance. Adding `eps` after the square root instead of inside it.
