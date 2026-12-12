Implement `train_logistic(X, y, steps=500, lr=0.5)` with full-batch gradient descent. `X` has shape `(n, d)` and `y` holds 0s and 1s.

1. Build `A` by putting a column of ones in front of `X`.
2. Start with `theta` as zeros of length `d + 1` (intercept first).
3. Repeat `steps` times: `p = sigmoid(A @ theta)`, then `theta = theta - lr * A.T @ (p - y) / n`.
4. Return `theta`.

Clip the score `A @ theta` to `[-500, 500]` before applying the sigmoid so large values do not overflow.

    X = np.array([[0.0], [1.0], [2.0], [3.0]]);  y = np.array([0., 0., 1., 1.])
    theta = train_logistic(X, y)
    (theta[0] + X @ theta[1:] > 0).astype(int)    # [0, 0, 1, 1]

## Constraints

- Raise `ValueError` if the shapes do not fit, if `y` contains anything but 0 and 1, or if `steps < 0` or `lr <= 0`.
- With `steps = 0` return zeros. Do not change the inputs.
