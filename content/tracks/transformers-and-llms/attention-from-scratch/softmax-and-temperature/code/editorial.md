## Approach: shift for safety, exponentiate, normalise

Softmax turns any list of scores into probabilities that add up to 1. Dividing the scores by a temperature first controls how peaked the result is:

```
z = np.asarray(x, dtype=float) / temperature
z = z - np.max(z, axis=axis, keepdims=True)
e = np.exp(z)
return e / e.sum(axis=axis, keepdims=True)
```

## Why subtract the maximum

`exp(1000)` overflows to infinity. Subtracting the largest score changes nothing about the result, because the same factor cancels top and bottom, but it makes the biggest exponent `exp(0) = 1`. Everything else is a number between 0 and 1.

## Check it on the examples

[1, 2, 3] gives [0.0900, 0.2447, 0.6652], and equal scores like [0, 0] give [0.5, 0.5]. An entry of minus infinity becomes `exp(-inf) = 0`, exactly 0.

## What temperature does

A low temperature, such as 0.1, magnifies differences, so the biggest score takes nearly everything. A high temperature flattens the distribution towards uniform. At 1 you get the plain softmax. It is the setting you adjust when sampling from a language model.

## Details that are tested

`x` can be a list or an array of any shape, and the softmax runs along `axis`. Raise `ValueError` if the temperature is not positive. Do not change the input.

## Common mistakes

Skipping the max shift. Multiplying by the temperature instead of dividing. Normalising along the wrong axis.
