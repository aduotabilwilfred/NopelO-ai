Implement `fit_linear(X, y)`. `X` has shape `(n, d)` and `y` has shape `(n,)`. Return the weights `theta` of shape `(d + 1,)` that minimise the sum of squared errors, with the **intercept first**: `theta[0]` is the intercept and `theta[1:]` are the weights of the d features.

    X = np.array([[0.0], [1.0], [2.0]])
    y = np.array([1.0, 3.0, 5.0])
    fit_linear(X, y)    # [1., 2.]

## Constraints

- It must still return a best fit when two features are identical (the normal equation has no unique solution then). Use a least-squares solver.
- Raise `ValueError` if `X` is not 2-D, `y` is not 1-D, or they have different numbers of rows, or there are no rows.
- Do not change the inputs.
