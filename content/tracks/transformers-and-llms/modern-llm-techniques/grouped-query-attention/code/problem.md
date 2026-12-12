Implement `grouped_query_attention(Q, K, V)` for **one query token**.

- `Q` has shape `(h, d)`: one query vector per query head.
- `K` has shape `(g, T, d)` and `V` has shape `(g, T, d_v)`: `g` key/value heads, each with `T` cached tokens.
- Query head `i` uses key/value head `i // (h // g)`.
- Each head computes `softmax(K_j @ q_i / sqrt(d))` and returns the weighted sum of the rows of `V_j`.

Return an array of shape `(h, d_v)`.

    # 2 query heads sharing one key/value head (g = 1)
    grouped_query_attention(np.zeros((2, 1)), np.array([[[1.], [1.]]]), np.array([[[2.], [4.]]]))    # [[3.], [3.]]

## Constraints

- Raise `ValueError` if `h` is not a multiple of `g`, or if the shapes do not fit.
- The softmax must be stable. Do not change the inputs.
