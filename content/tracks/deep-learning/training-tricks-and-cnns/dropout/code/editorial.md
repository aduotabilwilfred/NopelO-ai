## Approach: switch units off at random, scale up the rest

Dropout fights overfitting by randomly zeroing a share `p` of the units during training, so the network cannot lean on any single one. The random numbers `u` are passed in, so the result is exactly testable.

```
mask = (u >= p).astype(float)       # 1 = keep, 0 = drop
out = x * mask / (1 - p)
```

A unit is kept when `u >= p`, which happens with probability `1 - p`.

## Why divide by 1 - p

If you drop half the units, the layer's total output halves. Dividing the survivors by `1 - p` keeps the average the same, so nothing needs changing at test time, where dropout is simply switched off.

## Check it on the example

With `p = 0.5` and `u = [0.9, 0.1, 0.6, 0.3]`, units 1 and 3 are kept. The output is [2 * 2, 0, 6 * 2, 0] = [4, 0, 12, 0].

## The backward pass

Gradient flows only through the units that were kept, with the same scaling:

```
return dout * mask / (1 - p)
```

## Details that are tested

`p` must be at least 0 and below 1. With `p = 0` nothing changes. `x` and `u` (and `dout` and `mask`) must share a shape. Raise `ValueError` otherwise.

## Common mistakes

Using `u > p`, which changes the keep rule at the boundary. Forgetting the scaling. Using a fresh mask in the backward pass instead of the one from the forward pass.
