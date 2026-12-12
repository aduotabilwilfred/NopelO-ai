Implement `im2col(x, k, stride=1)`. `x` has shape `(C, H, W)`; there is no padding.

For every position of a `k x k` window (move `stride` steps at a time, scanning left to right and then top to bottom), take the patch `x[:, i*stride : i*stride+k, j*stride : j*stride+k]`, flatten it in `(C, k, k)` order, and make it one column. Return the matrix of shape `(C*k*k, out_h*out_w)`.

    x = np.arange(9.).reshape(1, 3, 3)
    im2col(x, 2)[:, 1]    # [1, 2, 4, 5]

## Constraints

- Raise `ValueError` if `x` is not 3-D, if `k` or `stride` is not a positive integer, or if the kernel is larger than the image.
- Do not change the input.
