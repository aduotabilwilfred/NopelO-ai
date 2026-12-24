Each function receives `dout`, the gradient of the loss with respect to the layer's output (same shape as the output), and the `cache` returned by your own forward function.

- `layer_norm_backward(dout, cache)` returns `(dx, dg, db)`.
- `mlp_backward(dout, cache)` returns `(dx, dw1, db1, dw2, db2)`.

Inputs have shape (B, T, d). You may go back and edit your forward functions if the cache is missing something: they are in the same file.

## Constraints

- Every gradient has the same shape as the array it belongs to.
- Gradients of weights, gains and biases are summed over batch and time.
- Do not change `dout` in place.
