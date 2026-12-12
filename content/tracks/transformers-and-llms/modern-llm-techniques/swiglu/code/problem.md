Implement `swiglu_ffn(x, W_gate, W_up, W_down)`. `x` is `(n, d)`, `W_gate` and `W_up` are `(d, h)` and `W_down` is `(h, d_out)`. Return

`(silu(x @ W_gate) * (x @ W_up)) @ W_down`

where `silu(z) = z * sigmoid(z)` and `*` is the element-wise product.

    swiglu_ffn(np.array([[1.]]), np.array([[2.]]), np.array([[3.]]), np.array([[1.]]))    # about [[5.285]]

## Constraints

- `silu` must stay finite for inputs like `-1000` and `1000`.
- Raise `ValueError` if the shapes do not fit: `W_gate` and `W_up` must have the same shape, `x` must have `d` columns and `W_down` must have `h` rows.
- Do not change the inputs.
