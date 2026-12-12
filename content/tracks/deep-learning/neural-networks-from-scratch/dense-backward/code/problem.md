Implement two functions.

`relu_backward(z, dout)` returns the gradient at the input of a ReLU: `dout` where `z > 0`, and `0` elsewhere (including `z == 0`).

`dense_backward(X, W, dout)` is the backward pass of `out = X @ W + b`. Given `dout` (the gradient of the loss with respect to `out`), return `(dX, dW, db)`:

- `dX = dout @ W.T`
- `dW = X.T @ dout`
- `db = dout.sum(axis=0)`

    X = np.array([[1., 2.], [3., 4.]]);  W = np.array([[3.], [4.]]);  dout = np.array([[1.], [2.]])
    dense_backward(X, W, dout)    # dX [[3, 4], [6, 8]], dW [[7], [10]], db [3]

## Constraints

- Raise `ValueError` if the shapes do not fit: `X` is `(n, d_in)`, `W` is `(d_in, d_out)` and `dout` is `(n, d_out)`. `z` and `dout` of `relu_backward` must have the same shape.
- Do not change the inputs.
