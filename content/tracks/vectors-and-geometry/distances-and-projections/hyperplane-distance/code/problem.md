Implement `signed_distance(X, w, b)`. `X` has shape `(N, d)` (one point per row), `w` has shape `(d,)` and `b` is a number. Return the `(N,)` vector of signed distances `(w · x + b) / ||w||`.

    signed_distance(np.array([[0., 0.], [3., 4.]]), np.array([3., 4.]), -5.0)    # [-1., 4.]

## Constraints

- Raise `ValueError` if the shapes do not fit, or if `w` is the zero vector.
- Do not change the inputs.
