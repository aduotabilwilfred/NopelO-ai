## Approach: average the models, then compare spread and offset

Train the same kind of model on many different random samples, and every model makes slightly different predictions for the same test points. Two things go wrong. The models can all be off in the same direction (bias), and they can disagree with each other (variance).

```
mean_pred = preds.mean(axis=0)                       # average over the models
bias_sq  = np.mean((mean_pred - y_true) ** 2)
variance = np.mean(preds.var(axis=0))                # spread across the models
mse      = np.mean((preds - y_true) ** 2)
```

## Check it on the example

Two models predict 1 and 3 for a point whose truth is 4. Their average is 2, which is 2 below the truth, so squared bias is 4. Their predictions are 1 apart from the average, so the variance is 1. The mean squared error is (9 + 1) / 2 = 5, which is exactly bias² plus variance.

## The decomposition

For squared error, the expected error splits into bias², variance and noise in the data itself. Here the data has no noise term, so `mse` equals `bias_sq + variance`. A tight cluster of predictions far from the truth is high bias. A wide scatter centred on the truth is high variance.

## Details that are tested

`preds` has one row per model and one column per test point. Use the population variance (NumPy's default, dividing by the number of models), so one model gives variance 0. Raise `ValueError` for wrong shapes, or no models or points. Return plain floats.

## Why it matters

Simple models tend to have high bias and low variance, and flexible models the opposite. Picking a model is largely about balancing the two.

## Common mistakes

Averaging over points before averaging over models. Using the sample variance. Comparing each model with the truth and calling that bias.
