## Approach: one partial derivative per coordinate

The gradient collects the slope of `f` along each coordinate direction into a vector. To find coordinate `i`, nudge only that coordinate up and down and take the central difference:

```
for i in range(x.size):
    up = x.copy(); down = x.copy()
    up[i] += h; down[i] -= h
    g[i] = (f(up) - f(down)) / (2 * h)
```

For f = x² + y² at [1, 2] the gradient is about [2, 4], which is [2x, 2y].

## Why copies

`up` and `down` must be separate copies. If you nudged `x` itself and forgot to undo it, every later coordinate would be measured from the wrong point, and the caller's array would be changed.

## What the gradient means

It points in the direction of steepest increase, and its length is how steep that is. Gradient descent steps the opposite way to go downhill.

## Details that are tested

Use the given `h`. Raise `ValueError` if the point is empty or not 1-D. Return a float array with one entry per coordinate.

## Common mistakes

Nudging two coordinates at once. Dividing by `h` instead of `2 * h`. Returning a Python list instead of an array.
