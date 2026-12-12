Implement `bias_variance(preds, y_true)`. `preds` has shape `(m, n)`: row `i` holds the predictions of model `i` (trained on its own random sample) for the same `n` test points. `y_true` has shape `(n,)`.

Return the tuple `(bias_sq, variance, mse)`:

- `bias_sq`: the mean over points of `(average prediction - truth) ** 2`, where the average is over the `m` models.
- `variance`: the mean over points of the **population** variance of the `m` predictions (divide by `m`).
- `mse`: the mean of `(prediction - truth) ** 2` over all models and points.

    preds = np.array([[1.], [3.]]);  y = np.array([4.])
    bias_variance(preds, y)    # (4.0, 1.0, 5.0)

## Constraints

- With one model the variance is 0. Raise `ValueError` if `preds` is not 2-D, `y_true` is not 1-D, the number of points differs, or there are no models or points.
- Return plain floats. Do not change the inputs.
