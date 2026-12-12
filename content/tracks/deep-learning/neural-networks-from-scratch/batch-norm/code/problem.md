Implement `batch_norm(X, gamma, beta, eps=1e-5)` for a batch `X` of shape `(n, d)`. Per column, compute the mean and the **population** variance (divide by `n`) over the batch, then

`out = gamma * (X - mean) / sqrt(var + eps) + beta`.

Return `(out, mean, var)`, where `mean` and `var` have shape `(d,)`.

    X = np.array([[1.], [3.]])
    out, mean, var = batch_norm(X, np.array([2.]), np.array([1.]))
    # out ≈ [[-1.], [3.]], mean [2.], var [1.]

## Constraints

- A constant column must give finite output (the column of `beta`), never `nan`.
- Raise `ValueError` if `X` is not 2-D or `gamma` / `beta` do not have shape `(d,)`.
- Do not change the inputs.
