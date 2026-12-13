## Approach: least squares with a penalty on the weights

Ridge regression adds `alpha` times the squared size of the weights to the loss, which keeps them small and the fit stable. Setting the gradient to zero gives a closed form: solve

```
(A.T @ A + alpha * P) @ theta = A.T @ y
```

where `A` is `X` with a column of ones in front and `P` is the identity with its top-left entry set to 0.

## Why leave the intercept out

The intercept just shifts the whole prediction up or down. Penalising it would drag the fit towards zero for no good reason. Setting `P[0, 0] = 0` removes it from the penalty.

## Check it on the example

With X = [-1, 0, 1], y = [-2, 0, 2] and alpha = 2: `A.T @ A` is [[3, 0], [0, 2]], and the penalty adds 2 to the second diagonal entry, giving [[3, 0], [0, 4]]. The right side `A.T @ y` is [0, 4]. So theta is [0, 1]. Plain least squares would give a slope of 2, and the penalty pulls it to 1.

## When alpha is 0

With `alpha = 0` this is ordinary least squares, and if two columns are identical then `A.T @ A` has no inverse. Using the pseudo-inverse `np.linalg.pinv` returns a sensible best fit instead of failing.

## Details that are tested

Raise `ValueError` for bad shapes or negative `alpha`. Return `theta` with the intercept first. Do not change the inputs.

## Common mistakes

Penalising the intercept. Using `np.linalg.inv`. Forgetting to multiply the identity by `alpha`.
