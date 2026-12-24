## Layer norm

Centre first, then reuse the centred values for the variance.

```
centred = x - x.mean(axis=-1, keepdims=True)
std = np.sqrt((centred ** 2).mean(axis=-1, keepdims=True) + eps)
xhat = centred / std
```

`keepdims=True` keeps the last axis so that everything broadcasts.

## MLP

`h = x @ w1 + b1`, `a = np.maximum(h, 0)`, `a @ w2 + b2`. For the backward pass, keep x, both weight matrices, h (to know which units were on) and a.
