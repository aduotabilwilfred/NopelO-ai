Implement `layer_norm(x, gamma, beta, eps=1e-5)`. Normalise over the **last axis**: subtract its mean, divide by `sqrt(variance + eps)` (the population variance, dividing by `n`), then multiply by `gamma` and add `beta`.

    x = np.array([[1.0, 3.0, 5.0, 7.0]])
    layer_norm(x, np.ones(4), np.zeros(4))   # [[-1.342, -0.447, 0.447, 1.342]]

## Constraints

- `x` has any shape with at least one axis. `gamma` and `beta` have shape `(x.shape[-1],)`. Otherwise raise `ValueError`.
- A row whose features are all equal has variance 0: the result must be `beta`, not `nan`.
- Return an array of the same shape as `x`. Do not change the inputs.
