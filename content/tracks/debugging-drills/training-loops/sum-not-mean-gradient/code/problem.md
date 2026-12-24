`sgd_step(w, X, y, lr)` performs one gradient step on the **mean** squared error of `X @ w` against `y` and returns the new weights.

The gradient of `mean((X @ w - y) ** 2)` is `2 * X.T @ (X @ w - y) / n`. Fix the function so that its step does not depend on the batch size.
