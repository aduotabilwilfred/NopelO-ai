## Approach: add a column of ones, then solve least squares

A linear model is `intercept + w1 * x1 + w2 * x2 + ...`. Putting a column of ones in front of `X` turns the intercept into just another weight, so everything becomes one matrix equation:

```
A = np.hstack([np.ones((n, 1)), X])
theta, *_ = np.linalg.lstsq(A, y, rcond=None)
```

`theta[0]` is the intercept and `theta[1:]` are the feature weights.

## Check it on the example

The points (0, 1), (1, 3), (2, 5) lie exactly on y = 1 + 2x, so the fit is [1, 2].

## Why lstsq and not the normal equation

The textbook answer is `inv(A.T @ A) @ A.T @ y`. It fails when two features are identical or one is a combination of others, because `A.T @ A` then has no inverse. `lstsq` still returns a best fit, choosing the smallest weights among the many that tie. It is also more accurate numerically.

## Details that are tested

`X` is 2-D, `y` is 1-D, and the row counts match. Raise `ValueError` otherwise, and for no rows. Do not change the inputs.

## What it minimises

The sum of squared errors between the predictions `A @ theta` and `y`. That is the same loss that gradient descent minimises in the optimisation track, here solved in one step.

## Common mistakes

Forgetting the column of ones, so the line is forced through the origin. Putting the ones column last, which moves the intercept to the end. Using `np.linalg.inv` and crashing on repeated features.
