Implement `huber_loss(y_true, y_pred, delta=1.0)`, the mean Huber loss over all the predictions.

With the residual `r = y_true - y_pred`, each item costs `0.5 * r**2` if `abs(r) <= delta`, and `delta * (abs(r) - 0.5 * delta)` otherwise. Return the mean cost.

    huber_loss([1, 2], [1.5, 5])   # 1.3125

## Constraints

- Inputs are lists or NumPy arrays of the same shape, with at least one item.
- Raise `ValueError` if the shapes differ, the inputs are empty, or `delta` is not positive.
- Return a plain `float`.
