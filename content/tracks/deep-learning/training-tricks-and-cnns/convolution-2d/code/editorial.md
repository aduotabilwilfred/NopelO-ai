## Approach: slide the kernel, multiply, add up

A convolution layer looks at small windows of an image. For each position, take the patch under the kernel, multiply it element by element with the kernel, and sum:

```
for i in range(oh):
    for j in range(ow):
        patch = image[i*stride : i*stride + kh, j*stride : j*stride + kw]
        out[i, j] = np.sum(patch * kernel)
```

The output size, with no padding, is `(H - kh) // stride + 1` rows and `(W - kw) // stride + 1` columns.

## Check it on the example

The image is 1 to 9 laid out in a 3 by 3 grid, and the kernel is [[1, 2], [0, 0]], which only looks at the top row of each window. The four windows give 1 + 2 * 2 = 5, 2 + 2 * 3 = 8, 4 + 2 * 5 = 14 and 5 + 2 * 6 = 17. The output is [[5, 8], [14, 17]].

## No flipping

Mathematical convolution flips the kernel first. Deep-learning libraries, and this problem, skip the flip. It is really cross-correlation, but since the kernel is learned, the difference does not matter.

## Details that are tested

Raise `ValueError` if either input is not 2-D, if the kernel is larger than the image, or if `stride` is not a positive integer. Do not change the inputs.

## Common mistakes

Flipping the kernel. Forgetting to multiply the window by the stride when slicing. Off-by-one in the output size.
