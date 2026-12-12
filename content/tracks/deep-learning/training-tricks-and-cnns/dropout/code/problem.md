Implement two functions.

`dropout_forward(x, p, u)`: `u` has the same shape as `x` and holds random numbers in `[0, 1)`. A unit is **kept** when `u >= p`. Return `(out, mask)` with `mask` a 0/1 float array and `out = x * mask / (1 - p)`.

`dropout_backward(dout, mask, p)`: return `dout * mask / (1 - p)`.

    dropout_forward(np.array([2., 4., 6., 8.]), 0.5, np.array([0.9, 0.1, 0.6, 0.3]))
    # out [4., 0., 12., 0.], mask [1., 0., 1., 0.]

## Constraints

- `p` must be at least `0` and below `1`: raise `ValueError` otherwise. Raise `ValueError` when the shapes differ.
- With `p = 0` nothing changes. Do not change the inputs.
