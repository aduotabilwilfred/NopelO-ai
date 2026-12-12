Implement `ridge_fit(X, y, alpha)`. Return `theta` of shape `(d + 1,)`, intercept first, from the closed form

    theta = (A.T @ A + alpha * P) @ theta = A.T @ y    # solve for theta

where `A` is `X` with a column of ones in front and `P` is the identity matrix with its top-left entry set to 0, so the **intercept is not penalised**.

    X = np.array([[-1.0], [0.0], [1.0]]);  y = np.array([-2.0, 0.0, 2.0])
    ridge_fit(X, y, 2.0)    # [0., 1.]

## Constraints

- `alpha = 0` must still work (plain least squares), including when columns are repeated: use a pseudo-inverse or a least-squares solver rather than an exact inverse.
- Raise `ValueError` if the shapes do not fit or `alpha < 0`.
- Do not change the inputs.
