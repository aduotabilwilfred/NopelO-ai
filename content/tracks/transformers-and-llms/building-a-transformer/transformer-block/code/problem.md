Implement `transformer_block(x, p)`, one pre-norm GPT block. `x` has shape `(T, d)`. `p` is a dictionary of parameters:

- `n_heads`, the number of heads
- `ln1_g`, `ln1_b`, `ln2_g`, `ln2_b`: LayerNorm scale and shift, each of shape `(d,)`
- `Wq`, `Wk`, `Wv`, `Wo`: attention matrices, each of shape `(d, d)`
- `W1` `(d, h)`, `b1` `(h,)`, `W2` `(h, d)`, `b2` `(d,)`: the feed-forward network

The steps are:

1. `h = layer_norm(x, ln1_g, ln1_b)` (with `eps = 1e-5`).
2. `Q, K, V = h @ Wq, h @ Wk, h @ Wv`. Split the columns into `n_heads` equal slices (head `i` takes columns `i*dh .. (i+1)*dh - 1`) and run causal attention on each: `softmax(Q K.T / sqrt(dh))` with future positions set to `-inf`.
3. Glue the heads' outputs side by side, multiply by `Wo` and add the result to `x`.
4. `h = layer_norm(x, ln2_g, ln2_b)`, then add the feed-forward output `gelu(h @ W1 + b1) @ W2 + b2` to `x`.

Use the tanh version of GELU. Return the final `x`, of shape `(T, d)`.

## Constraints

- Raise `ValueError` if `n_heads < 1` or `d` is not divisible by `n_heads`.
- Do not change `x` or the arrays in `p`.
