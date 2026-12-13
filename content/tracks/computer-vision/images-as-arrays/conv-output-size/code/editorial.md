## Approach: count how many places the kernel fits

Pad both sides of the input with `pad` zeros, so its size becomes `n + 2 * pad`. A kernel of size `k` starts at position 0, then moves `stride` at a time while it still fits. The number of positions is:

```
(n + 2 * pad - k) // stride + 1
```

The `- k` leaves room for the kernel itself. The floor division discards any partial step, and the `+ 1` counts the very first position.

## Check it on the examples

Size 28 with a 3-wide kernel, stride 1 and no padding: `(28 - 3) // 1 + 1 = 26`. With stride 2 and padding 1: `(28 + 2 - 3) // 2 + 1 = 27 // 2 + 1 = 13 + 1 = 14`.

## Why it is worth knowing

Every convolution and pooling layer changes the size of the image, and mistakes in this formula are the usual reason that shapes do not line up between layers. Padding of `(k - 1) / 2` with stride 1 keeps the size the same.

## Details that are tested

Return a plain `int`. Raise `ValueError` if an argument is not an integer, if `n`, `k` or `stride` is below 1, if `pad` is negative, or if the kernel does not fit (`k > n + 2 * pad`).

## Common mistakes

Forgetting to double the padding. Leaving out the `+ 1`. Using true division and getting a float.
