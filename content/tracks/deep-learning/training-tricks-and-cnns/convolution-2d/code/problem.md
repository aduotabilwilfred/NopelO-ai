Implement `conv2d(image, kernel, stride=1)`: a **valid** (no padding) 2-D convolution, **without flipping** the kernel. For each output position, multiply the window of the image under the kernel by the kernel and sum. The output has shape `((H - kh) // stride + 1, (W - kw) // stride + 1)`.

    img = np.arange(1., 10.).reshape(3, 3)
    conv2d(img, np.array([[1., 2.], [0., 0.]]))    # [[5., 8.], [14., 17.]]

## Constraints

- Raise `ValueError` if `image` or `kernel` is not 2-D, if the kernel is larger than the image in either direction, or if `stride` is not a positive integer.
- Do not change the inputs.
