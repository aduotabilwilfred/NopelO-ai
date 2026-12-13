## Approach: three matrix products from the chain rule

A dense layer computes `out = X @ W + b`. Given `dout`, the gradient of the loss with respect to `out`, each input's gradient follows from the shapes:

```
dX = dout @ W.T
dW = X.T @ dout
db = dout.sum(axis=0)
```

Shapes are the guide. `dX` must be `(n, d_in)`, which is `(n, d_out) @ (d_out, d_in)`. `dW` must be `(d_in, d_out)`, which is `(d_in, n) @ (n, d_out)`. The bias was added to every row, so its gradient is the sum over rows.

## Check it on the example

With `X = [[1, 2], [3, 4]]`, `W = [[3], [4]]` and `dout = [[1], [2]]`: `dX` is each `dout` times `W.T`, so [[3, 4], [6, 8]]. `dW` is `X.T @ dout`, which is [[1 + 6], [2 + 8]] = [[7], [10]]. `db` is 1 + 2 = 3.

## The ReLU part

`relu_backward(z, dout)` lets the gradient through only where the layer's input was positive:

```
return dout * (z > 0)
```

At exactly 0, the comparison is false, so the gradient is 0.

## Details that are tested

Raise `ValueError` if `X` is not `(n, d_in)`, `W` is not `(d_in, d_out)`, or `dout` is not `(n, d_out)`. For ReLU, `z` and `dout` must have the same shape. Do not change the inputs.

## Common mistakes

Forgetting to transpose. Using `z >= 0`. Averaging the bias gradient over the batch when `dout` already includes the `1/n`.
