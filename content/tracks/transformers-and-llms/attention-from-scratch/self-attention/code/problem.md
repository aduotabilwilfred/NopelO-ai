Implement `self_attention(X, Wq, Wk, Wv)`. `X` has shape `(T, d_model)`, `Wq` and `Wk` have shape `(d_model, d_k)` and `Wv` has shape `(d_model, d_v)`.

Compute `Q = X @ Wq`, `K = X @ Wk` and `V = X @ Wv`. The weights are `softmax(Q @ K.T / sqrt(d_k))` taken along each row. Return `(out, weights)`, where `out = weights @ V`.

    X = np.eye(2)
    out, w = self_attention(X, np.eye(2), np.eye(2), np.eye(2))
    w   # [[0.670, 0.330], [0.330, 0.670]]

## Constraints

- `out` has shape `(T, d_v)` and `weights` has shape `(T, T)`. Every row of `weights` adds up to 1.
- Raise `ValueError` if the shapes do not fit together.
- Do not change the arrays that were passed in.
