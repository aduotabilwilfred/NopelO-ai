## Approach: change one coordinate, hold the rest still

A partial derivative is the slope of `f` along one coordinate while all the others stay fixed. Copy the point, nudge only coordinate `i` up and down, and use the central difference:

```
up = x.copy(); down = x.copy()
up[i] += h; down[i] -= h
return float((f(up) - f(down)) / (2 * h))
```

## Check it on the example

f = x² * y at [2, 3]. With respect to x the slope is 2xy = 12. With respect to y it is x² = 4. The code gives about 12 for `i = 0` and about 4 for `i = 1`.

## Validating the index

`i` must be between 0 and the last coordinate. Negative values are rejected here even though Python lists accept them, because a bug that passes -1 would silently measure the last coordinate. Raise `ValueError` for any index out of range.

## Details that are tested

Work on a float copy so the caller's array is never changed. Use the given `h`. Return a plain Python `float`.

## Common mistakes

Nudging `x` in place and forgetting to restore it. Dividing by `h` rather than `2 * h`. Allowing a negative index.
