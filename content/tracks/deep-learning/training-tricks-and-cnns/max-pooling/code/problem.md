Implement two functions for non-overlapping max pooling of a 2-D map `x` with a `size × size` window (the stride equals `size`).

`max_pool2d(x, size)` returns a map of shape `(H // size, W // size)`: the maximum of each block. Leftover rows and columns at the bottom and right edges are dropped.

`max_pool_backward(x, size, dout)` returns `dx` with the shape of `x`. For each block, the matching entry of `dout` goes to the position of that block's **first maximum in row-major order**. Every other position is `0`.

    x = np.array([[1., 3., 2., 0.], [4., 2., 1., 1.], [0., 0., 5., 6.], [1., 2., 7., 8.]])
    max_pool2d(x, 2)    # [[4., 2.], [2., 8.]]

## Constraints

- Raise `ValueError` if `x` is not 2-D, if `size` is not a positive integer that fits inside `x`, or if `dout` does not have the pooled shape.
- Do not change the inputs.
