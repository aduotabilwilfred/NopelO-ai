## Approach: compare your formula against numbers you measured

Writing a gradient by hand is error-prone. A gradient check computes the gradient a second way, numerically, and measures how far the two disagree.

```
n[i] = (f(up) - f(down)) / (2 * h)     # one coordinate nudged at a time
a = grad(x)                            # your formula
return norm(a - n) / (norm(a) + norm(n))
```

## Check it on the example

With f = x² + y² at [1, 2] the true gradient is [2, 4]. The wrong formula `[2*x, y]` returns [2, 2]. The difference is [0, 2] with length 2, and the two gradients have lengths 2.83 and 4.47, so the relative error is 2 / 7.30, about 0.274. A correct formula would give something near 1e-10.

## Why relative

An absolute difference of 0.001 is tiny for a gradient of size 1000 and huge for one of size 0.001. Dividing by the sizes makes the check mean the same thing everywhere.

## Details that are tested

If both gradients are exactly zero, the denominator is zero, so return 0.0. Pass copies to `f` and `grad`, so a function that changes its argument cannot corrupt the point. Return a plain `float`.

## How it is used

Before trusting a hand-written backward pass, run this on a few random points. An error much bigger than about 1e-6 almost always means a bug.

## Common mistakes

Nudging all coordinates at once. Using a one-sided difference. Passing `x` itself to `grad`, so it can modify it.
