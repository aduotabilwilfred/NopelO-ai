## Approach: normalise, attend, add; normalise, feed forward, add

A GPT block has two halves, each with the same shape: normalise, apply a sub-layer, and add the result back to the input (a residual connection). This is the pre-norm layout.

Attention half:

```
h = layer_norm(x, ln1_g, ln1_b)
Q, K, V = h @ Wq, h @ Wk, h @ Wv
for each head i with columns s = i*dh .. (i+1)*dh - 1:
    S = Q[:, s] @ K[:, s].T / sqrt(dh)          # scores
    S[future positions] = -inf                   # causal mask
    out_i = softmax(S) @ V[:, s]
x = x + concatenate(outs, axis=1) @ Wo
```

Feed-forward half:

```
h = layer_norm(x, ln2_g, ln2_b)
x = x + gelu(h @ W1 + b1) @ W2 + b2
```

## Why the residuals

Adding the input back gives gradients a direct path through the network, which is what lets many blocks be stacked and still train. Each sub-layer only has to learn a correction.

## Putting the earlier pieces together

The layer norm, causal mask, per-head attention, and tanh GELU are all pieces from earlier problems. The heads are slices of the same `Q`, `K` and `V` columns, and their outputs are glued side by side before `Wo` mixes them.

## Shape check

The input and output are both `(T, d)`, which is why blocks can be chained. `d` must divide evenly by `n_heads`.

## Common mistakes

Normalising after the residual, which is the older post-norm layout. Forgetting the causal mask. Concatenating heads along the wrong axis. Adding the residual to the normalised values instead of to `x`.
