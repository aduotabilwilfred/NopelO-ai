## Approach: gradient descent on the mean squared error

To fit `y = w * x + b`, measure how wrong the line is, and nudge `w` and `b` to make it less wrong. The error at each point is `err = w * x + b - y`. The slope of the mean squared error is:

```
dw = 2 * mean(err * x)
db = 2 * mean(err)
```

Move each parameter against its slope: `w -= lr * dw` and `b -= lr * db`.

## Check it on the example

The points (0,1), (1,3), (2,5), (3,7), (4,9) lie exactly on y = 2x + 1. Starting from w = b = 0, repeated steps approach w = 2 and b = 1.

## Same errors for both

Compute `err` once per step and use it for both updates. If you updated `w` first and then recomputed the errors for `b`, the two parameters would not move together, and the result would be a different, slower algorithm.

## Details that are tested

Start both at 0. With `steps = 0` return (0.0, 0.0). Require 1-D inputs of equal length with at least 2 points. Return two plain floats and leave the inputs untouched.

## Why it converges

For this loss, the surface is a smooth bowl with one bottom. With a small enough learning rate every step goes downhill, and it settles at the true best line.

## Common mistakes

Forgetting the `err * x` for the slope on `w`. Using the sum instead of the mean, which scales the step by the number of points. Updating `w` before computing `db`.
