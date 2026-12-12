Implement two functions.

`gelu(x)` is the tanh approximation of GELU, element by element: `0.5 * x * (1 + tanh(sqrt(2 / pi) * (x + 0.044715 * x**3)))`.

`feed_forward(x, W1, b1, W2, b2)` returns `gelu(x @ W1 + b1) @ W2 + b2`.

    gelu(np.array([-1.0, 0.0, 1.0]))   # [-0.1588, 0.0, 0.8412]

## Constraints

- `x` has shape `(T, d)`, `W1` has shape `(d, h)`, `b1` has shape `(h,)`, `W2` has shape `(h, d_out)` and `b2` has shape `(d_out,)`. Raise `ValueError` if they do not fit together.
- `gelu` accepts numbers and arrays of any shape and returns an array of the same shape. It must stay finite for very large positive and negative inputs.
- Do not change the inputs.
