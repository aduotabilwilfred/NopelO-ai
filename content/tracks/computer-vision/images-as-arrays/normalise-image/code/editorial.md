## Approach: scale to 0 to 1, standardise each channel, move channels first

Networks train better on inputs centred near 0 with a similar spread. Pixels run from 0 to 255, so scale them to 0 to 1, then subtract each channel's mean and divide by its standard deviation:

```
x = img / 255.0
x = (x - mean) / std           # mean and std have one entry per channel
return np.transpose(x, (2, 0, 1))
```

The `mean` and `std` arrays have shape `(C,)`, so NumPy lines them up with the last axis, the channels, automatically.

## Check it on the example

A single-channel image with pixels 0 and 255, a mean of 0.5 and a standard deviation of 0.5. The pixel 0 becomes `(0 - 0.5) / 0.5 = -1`, and 255 becomes `(1 - 0.5) / 0.5 = 1`.

## Channels first

Images are usually stored height, width, channels, but most deep learning code wants channels, height, width. `np.transpose(x, (2, 0, 1))` moves the last axis to the front.

## Details that are tested

Raise `ValueError` if `img` is not 3-D, if `mean` or `std` does not have exactly `C` entries, or if any `std <= 0`. Return floats and leave the input unchanged.

## Common mistakes

Transposing before normalising, so the broadcasting no longer lines up. Forgetting the `/ 255`. Using one mean for all channels.
