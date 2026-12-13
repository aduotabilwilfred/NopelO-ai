## Approach: scale by the root-mean-square, skip the mean

Layer norm subtracts the mean and divides by the standard deviation. RMS norm drops the mean subtraction, and only rescales each vector so its root-mean-square is about 1. It is cheaper, and in practice works just as well:

```
rms = np.sqrt(np.mean(x ** 2, axis=1, keepdims=True) + eps)
return x / rms * gain
```

The mean of the squares is taken over the `d` features of each row.

## Check it on the example

The row [3, 4] has `mean(x²) = (9 + 16) / 2 = 12.5`, so the RMS is about 3.5355. Dividing gives [0.849, 1.131], with a gain of 1.

## The zero row

An all-zero row has an RMS of 0, but with `eps` inside the square root the divisor is `sqrt(eps)`, small but not 0. The numerator is 0, so the result is exactly zeros, not `nan`.

## Difference from layer norm

The output of RMS norm is not centred: its mean can be anything. It also has no shift `beta`, only the learned `gain`. Many modern models, including the Llama family, use it.

## Details that are tested

Raise `ValueError` if `x` is not 2-D or `gain` does not have shape `(d,)`. Do not change the inputs.

## Common mistakes

Subtracting the mean by habit. Taking `mean` of `x` rather than `x ** 2`. Putting `eps` outside the square root.
