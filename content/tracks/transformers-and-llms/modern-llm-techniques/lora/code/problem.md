Implement two functions.

`lora_forward(x, W, A, B, alpha)`: `x` is `(n, d_in)`, `W` is `(d_in, d_out)`, `A` is `(d_in, r)` and `B` is `(r, d_out)`. The rank `r` is the number of columns of `A`. Return

`x @ W + (alpha / r) * ((x @ A) @ B)`

`lora_param_counts(d_in, d_out, r)`: return `(full, lora)`: the number of parameters of the full matrix `d_in * d_out`, and the number of trainable LoRA parameters `r * (d_in + d_out)`.

    lora_param_counts(1000, 1000, 8)    # (1000000, 16000)

## Constraints

- Raise `ValueError` if the shapes do not fit, or if any size passed to `lora_param_counts` is below 1.
- If `B` is all zeros the result must equal `x @ W` exactly. Do not change the inputs.
