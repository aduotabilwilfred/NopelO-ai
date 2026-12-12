Implement `ridge_loss_and_grad(w, X, y, lam)`. It returns `(loss, grad)` for a linear model with a weight-decay penalty.

- `loss = mean((X @ w - y)**2) + lam * sum(w**2)`
- `grad = (2 / n) * X.T @ (X @ w - y) + 2 * lam * w`, where `n = len(y)`.

    X, y = np.eye(2), np.array([1.0, 1.0])
    ridge_loss_and_grad(np.array([1.0, 2.0]), X, y, 0.5)   # (3.0, array([1., 3.]))

## Constraints

- `w` has shape `(d,)`, `X` has shape `(n, d)` and `y` has shape `(n,)`. Raise `ValueError` if the shapes do not fit together, or if `lam` is negative.
- Return the loss as a plain `float` and the gradient as an array of shape `(d,)`.
- Do not change the arrays that were passed in.
