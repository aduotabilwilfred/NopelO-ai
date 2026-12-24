## MLP: walk the forward pass backwards

Forward is linear, ReLU, linear. Backward visits them in the other order.

```
dw2, db2 = flat(a).T @ flat(dout), flat(dout).sum(axis=0)
dh = (dout @ w2.T) * (h > 0)
dw1, db1 = flat(x).T @ flat(dh), flat(dh).sum(axis=0)
dx = dh @ w1.T
```

Flattening (B, T, d) to (B·T, d) makes the matrix product add over every position for you.

## Layer norm: three paths

An input reaches the output directly, through the mean and through the std. With `d = dout * g`:

- directly: `d / std`
- through the mean: subtract the mean of `d`
- through the std: subtract `xhat * mean(d * xhat)`

`dx = (d - d.mean() - xhat * (d * xhat).mean()) / std`, with the means over the last axis.

## A free check

Adding a constant to a vector does not change its layer norm, so every row of `dx` must sum to 0.
