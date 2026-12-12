Implement `vjp(grad_out, J)`, which sends a gradient back through one step of a chain. The name stands for vector-Jacobian product.

    g = [1, 2]
    J = [[1, 2, 3],
         [4, 5, 6]]
    vjp(g, J)   # [9., 12., 15.]

`grad_out` has one entry per output of the step, and `J` has shape `(outputs, inputs)`. The answer has one entry per input: `grad_out @ J`.

## Constraints

- `grad_out` must be 1-D and `J` must be 2-D, with `len(grad_out)` equal to the number of rows of `J`. Otherwise raise `ValueError`.
- Return a new float array of shape `(inputs,)`.
