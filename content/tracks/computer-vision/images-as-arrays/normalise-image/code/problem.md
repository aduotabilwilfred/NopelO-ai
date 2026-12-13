Implement `normalise_image(img, mean, std)`. `img` has shape `(H, W, C)` and holds numbers from 0 to 255. `mean` and `std` each have `C` entries.

1. Divide by `255`.
2. Subtract `mean` and divide by `std`, per channel.
3. Return the channels-first array of shape `(C, H, W)`.

    normalise_image(np.array([[[0], [255]]]), [0.5], [0.5])    # [[[-1., 1.]]]

## Constraints

- Raise `ValueError` if `img` is not 3-D, if `mean` or `std` does not have exactly `C` entries, or if any `std <= 0`.
- Return floats. Do not change the input.
