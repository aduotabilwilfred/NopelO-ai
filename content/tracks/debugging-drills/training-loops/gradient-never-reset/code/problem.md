The function `train_linear(X, y, lr, steps)` fits `y ~ X @ w` by full-batch gradient descent on the mean squared error and returns `w` (shape `(d,)`, starting from zeros). It computes the gradient one sample at a time. It currently gives wrong weights after the first step.

Fix it so each step uses only the gradient at the current weights:

    grad = (2 / n) * X.T @ (X @ w - y)

## Constraints

- Do not change the function name or signature. Keep the per-sample loop if you like; the result must match the formula above.
