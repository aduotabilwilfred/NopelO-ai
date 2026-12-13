## Approach: turn each window into a column

A convolution slides a kernel over an image, but doing that with loops is slow. If you copy every window out as a column, the whole convolution becomes one matrix product: flatten the kernels into rows, multiply by this matrix, and every output comes out at once. This is how many libraries run convolutions fast.

```
for i in range(oh):
    for j in range(ow):
        patch = x[:, i*stride : i*stride + k, j*stride : j*stride + k]
        cols[:, idx] = patch.reshape(-1)
        idx += 1
```

The result has `C * k * k` rows (one per value in a window) and `out_h * out_w` columns (one per window).

## Check it on the example

A 1 by 3 by 3 image holding 0 to 8, with a 2 by 2 window. Windows go left to right, then top to bottom. Column 1 is the second window, at the top and one step right, containing [[1, 2], [4, 5]]. Flattened it is [1, 2, 4, 5].

## The ordering

The patch is flattened in `(C, k, k)` order: channel first, then rows, then columns. A kernel must be flattened the same way for the product to line up.

## Details that are tested

Raise `ValueError` if `x` is not 3-D, if `k` or `stride` is not a positive integer, or if the kernel is larger than the image. Do not change the input.

## Common mistakes

Scanning columns before rows, so windows come out in the wrong order. Flattening in a different axis order. Mixing up the number of rows and columns of the result.
