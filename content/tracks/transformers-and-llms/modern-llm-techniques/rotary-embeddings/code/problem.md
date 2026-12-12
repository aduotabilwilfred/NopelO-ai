Implement `rope(x, positions, base=10000.0)`. `x` has shape `(seq, d)` with `d` even, and `positions` has shape `(seq,)`.

For each pair `i = 0 .. d/2 - 1`, the features `(x[:, 2i], x[:, 2i+1])` are rotated by the angle `positions * base ** (-2i / d)`:

- `new_even = even * cos - odd * sin`
- `new_odd  = even * sin + odd * cos`

    rope(np.array([[1., 0.]]), np.array([1.5708]))    # about [[0., 1.]]

## Constraints

- Raise `ValueError` if `x` is not 2-D, if `d` is odd, or if `positions` does not have one value per row.
- Do not change the inputs.
