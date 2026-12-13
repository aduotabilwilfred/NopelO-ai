## Approach: slice a window, then reverse its width

Random crops and flips are two of the most common ways to augment training images. The image is laid out channels first, `(C, H, W)`, so a window is a slice of the last two axes, and a left-right mirror reverses the last axis:

```
patch = img[:, top:top + size, left:left + size]
if flip:
    patch = patch[:, :, ::-1]
return patch.copy()
```

## Check it on the example

The numbers 0 to 8 laid out as a 3 by 3 image. Cropping a window of size 2 starting at column 1 gives [[1, 2], [4, 5]]. Flipping left to right gives [[2, 1], [5, 4]].

## Why copy

A NumPy slice is a view that shares memory with the original. If you changed it, the original image would change too. `.copy()` makes the result independent, which the problem requires.

## Details that are tested

Raise `ValueError` if `img` is not 3-D, if `size < 1`, or if the window is not fully inside the image. A negative `top` or `left` counts as outside, even though Python slicing would accept it silently.

## Common mistakes

Flipping the height axis instead of the width. Forgetting the copy. Allowing negative offsets, which wrap round instead of failing.
