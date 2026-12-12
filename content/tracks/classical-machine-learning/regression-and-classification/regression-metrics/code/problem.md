Implement `regression_metrics(y_true, y_pred)` and return the tuple `(mse, mae, r2)`:

- `mse` is the mean of the squared errors.
- `mae` is the mean of the absolute errors.
- `r2 = 1 - SS_res / SS_tot`, where `SS_res` is the sum of squared errors and `SS_tot` is the sum of squared distances of `y_true` from its own mean.

    regression_metrics(np.array([3., 5., 7.]), np.array([2., 5., 9.]))   # (1.667, 1.0, 0.375)

## Constraints

- If `y_true` is constant then `SS_tot` is 0. Return `r2 = 1.0` for a perfect prediction and `0.0` otherwise, never `nan` or `inf`.
- Raise `ValueError` if the inputs are not 1-D, are empty, or have different lengths. Return plain floats.
