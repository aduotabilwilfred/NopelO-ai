Write two functions. Both work on arrays of shape (..., d) and return `(out, cache)`, where the cache is again yours to choose.

- `layer_norm_forward(x, g, b, eps=1e-5)`: `g * (x - mean) / sqrt(var + eps) + b`, with mean and population variance over the last axis.
- `mlp_forward(x, w1, b1, w2, b2)`: `relu(x @ w1 + b1) @ w2 + b2`.

## Constraints

- A constant vector must come out finite.
- Do not change `x` in place.
