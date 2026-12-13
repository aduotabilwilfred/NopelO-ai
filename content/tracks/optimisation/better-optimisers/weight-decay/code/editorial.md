## Approach: mean squared error plus a penalty on large weights

Ridge regression adds `lam` times the sum of squared weights to the loss. Big weights now cost something, so the fit prefers smaller, smoother solutions that overfit less.

```
err = X @ w - y
loss = (err * err).mean() + lam * (w * w).sum()
grad = (2.0 / n) * (X.T @ err) + 2.0 * lam * w
```

## Where the gradient comes from

The error term has slope `(2/n) * X.T @ err`, and the penalty `lam * w²` has slope `2 * lam * w`. Add them. The penalty's gradient simply pulls every weight towards zero, which is why it is also called weight decay.

## Check it on the example

With X as the identity, y = [1, 1], w = [1, 2] and lam = 0.5: the errors are [0, 1], so the mean squared error is 0.5. The penalty is 0.5 * (1 + 4) = 2.5. The loss is 3.0. The gradient is the error part [0, 1] plus the decay part [1, 2], which is [1, 3].

## Validating

Shapes must be `w: (d,)`, `X: (n, d)`, `y: (n,)`. `lam` cannot be negative. Raise `ValueError` otherwise. Return the loss as a plain `float`.

## Common mistakes

Penalising the mean of `w²` instead of the sum. Forgetting the factor 2 in the penalty's gradient. Dividing the penalty by `n`.
