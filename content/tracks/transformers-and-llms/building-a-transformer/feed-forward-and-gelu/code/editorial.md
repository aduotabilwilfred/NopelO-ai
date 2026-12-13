## Approach: widen, bend, narrow

Between attention layers, a transformer passes each token through a small two-layer network. The first layer widens the vector, a smooth non-linearity bends it, and the second layer narrows it back:

```
return gelu(x @ W1 + b1) @ W2 + b2
```

## GELU

GELU is like ReLU, but smooth. It scales each input by roughly the chance that a standard normal value is below it. The common tanh approximation is:

```
0.5 * x * (1 + np.tanh(np.sqrt(2 / np.pi) * (x + 0.044715 * x ** 3)))
```

## Check it on the example

`gelu(-1)` is about -0.1588, `gelu(0)` is 0, and `gelu(1)` is about 0.8412. Notice that it is not symmetric: small negative values are squashed, not cut to exactly 0 as in ReLU.

## Stays finite

For very large positive `x`, the `tanh` saturates at 1 and the result is just `x`. For very large negative `x` it saturates at -1 and the result is 0. Both are finite, even though `x ** 3` is large.

## Shapes

`x` is `(T, d)`, `W1` is `(d, h)`, `b1` is `(h,)`, `W2` is `(h, d_out)` and `b2` is `(d_out,)`. Raise `ValueError` if they do not fit. `gelu` itself accepts any shape. Do not change the inputs.

## Common mistakes

Using the wrong constant, 0.044715, or putting the cubic term outside the `tanh`. Applying GELU after the second layer. Forgetting a bias.
