Write two functions.

- `softmax(z)`: softmax over the last axis, for an array of any shape.
- `attention_forward(x, qkv, proj, heads)`: returns `(out, cache)`.

For `x` of shape (B, T, d):

1. `x @ qkv` has shape (B, T, 3d). The first d columns are the queries, then the keys, then the values.
2. Split each into `heads` pieces of size `d // heads`, in order.
3. Scores are `q @ kᵀ / sqrt(d // heads)`. Block every position after the current one.
4. Softmax, mix the values, join the heads back to (B, T, d) and multiply by `proj`.

`cache` is yours: any tuple holding what the backward pass will need. The tests never look inside it.

## Constraints

- `softmax` must not overflow for scores in the thousands.
- Changing a later token must not change any earlier output.
