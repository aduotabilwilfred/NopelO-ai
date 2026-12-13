## Approach: three ways to say how far off the predictions are

Each metric starts from the errors, `err = y_pred - y_true`:

```
mse = np.mean(err ** 2)
mae = np.mean(np.abs(err))
r2  = 1 - ss_res / ss_tot
```

MSE punishes big mistakes heavily, because it squares them. MAE treats every unit of error equally and is in the same units as the target. R² compares your model with the laziest possible one, always guessing the mean.

## Check it on the example

Targets [3, 5, 7] and predictions [2, 5, 9] have errors -1, 0, 2. MSE is 5/3, about 1.667, and MAE is 1.0. The residual sum of squares is 5. The targets' own spread around their mean 5 is 4 + 0 + 4 = 8. So R² is 1 - 5/8 = 0.375.

## Reading R²

1 is a perfect fit. 0 means no better than guessing the mean. It can even be negative, when the model is worse than that.

## The constant target

If every target is equal, `ss_tot` is 0 and R² divides by zero. The problem asks for 1.0 when the prediction is perfect and 0.0 otherwise, never `nan` or `inf`.

## Details that are tested

Raise `ValueError` for non-1-D, empty or unequal-length inputs. Return plain floats.

## Common mistakes

Taking the square root and calling it MSE (that is RMSE). Computing `ss_tot` around zero instead of the mean. Dividing `ss_res` by `n` but not `ss_tot`.
