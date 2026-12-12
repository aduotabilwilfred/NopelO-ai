Implement `dense_forward(X, W, b, activation="relu")`. Compute `z = X @ W + b`, then apply the activation: `"relu"`, `"sigmoid"`, `"tanh"` or `"identity"`. Return an array of shape `(n, d_out)`.

    X = np.array([[1., -2.]]);  W = np.array([[1., 2.], [3., -1.]]);  b = np.array([1., 0.])
    dense_forward(X, W, b, "relu")    # [[0., 4.]]

## Constraints

- Sigmoid must stay finite for inputs like `-1000` and `1000`, without overflow warnings turning into `nan`.
- Raise `ValueError` for an unknown activation name, or when the shapes do not fit (`X` is `(n, d_in)`, `W` is `(d_in, d_out)`, `b` is `(d_out,)`).
- Do not change the inputs.
