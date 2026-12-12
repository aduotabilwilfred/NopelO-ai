Implement `flip_and_crop(img, flip, top, left, size)`. `img` has shape `(C, H, W)`.

1. Take the window `img[:, top:top+size, left:left+size]`.
2. If `flip` is true, mirror that window left-to-right (reverse the width axis).
3. Return it as a **new** array of shape `(C, size, size)`.

    img = np.arange(9).reshape(1, 3, 3)
    flip_and_crop(img, True, 0, 1, 2)    # [[[2, 1], [5, 4]]]

## Constraints

- Raise `ValueError` if `img` is not 3-D, if `size < 1`, or if the window is not completely inside the image (this includes negative `top` or `left`).
- Changing the result must not change `img`.
