Implement `train_mlp(X, y, params, lr, steps)`: a network with one `tanh` hidden layer and a linear scalar output, trained by plain gradient descent on the **mean squared error**.

- `params = (W1, b1, W2, b2)` with shapes `(d, h)`, `(h,)`, `(h,)` and a scalar. The prediction is `tanh(X @ W1 + b1) @ W2 + b2`, shape `(n,)`.
- Loss: `mean((prediction - y) ** 2)`.
- Each step computes **all** gradients from the current parameters, and only then updates every parameter by `param -= lr * grad`.
- Return `(new_params, losses)`. `losses` is a NumPy array of length `steps + 1`: the loss before any step, and the loss after each step.

With `steps = 0` the parameters come back unchanged and `losses` holds one value.

## Constraints

- Do not change the arrays you were given: return new ones.
- Raise `ValueError` if the shapes do not fit, if `lr <= 0`, or if `steps < 0`.
