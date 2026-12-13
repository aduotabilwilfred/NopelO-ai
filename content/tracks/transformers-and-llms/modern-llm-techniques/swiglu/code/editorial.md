## Approach: a gated feed-forward layer

Instead of one hidden layer with an activation, SwiGLU uses two parallel ones. One, passed through SiLU, acts as a gate. The other carries the content. Their element-wise product is then projected back down:

```
(silu(x @ W_gate) * (x @ W_up)) @ W_down
```

SiLU is `z * sigmoid(z)`: a smooth curve that is near 0 for negative `z` and near `z` for positive `z`.

## Check it on the example

With `x = 1`: the gate is `silu(2) = 2 * sigmoid(2) = 1.7616`, and the content is 3. Their product is 5.285, and the down projection of 1 leaves it at about 5.285.

## A SiLU that does not overflow

The obvious `z / (1 + exp(-z))` overflows for very negative `z`. Split by sign, so the exponent is never large and positive:

```
pos = z >= 0
out[pos]  = z[pos] / (1 + np.exp(-z[pos]))
e = np.exp(z[~pos])
out[~pos] = z[~pos] * e / (1 + e)
```

This stays finite even at plus or minus 1000.

## Why a gate

The gate lets the network decide, per feature, how much of the content passes. Models like Llama and PaLM use this form because it works better than a plain GELU layer of the same cost.

## Details that are tested

`W_gate` and `W_up` must share a shape, `x` must have `d` columns, and `W_down` must have `h` rows. Raise `ValueError` otherwise. Do not change the inputs.

## Common mistakes

Applying SiLU to both branches. Adding instead of multiplying. Using the naive sigmoid.
