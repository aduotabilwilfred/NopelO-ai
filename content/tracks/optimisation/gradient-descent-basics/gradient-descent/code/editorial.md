## Approach: step downhill, over and over

The gradient points uphill, so move the opposite way by a small amount `lr` and repeat:

```
x = x - lr * grad(x)
```

## Check it on the example

For f(x) = x², the gradient is 2x. Starting at 3 with `lr = 0.1`: step one gives 3 - 0.1 * 6 = 2.4, step two gives 2.4 - 0.1 * 4.8 = 1.92. Each step multiplies x by 0.8, so it shrinks towards the minimum at 0.

## Details that are tested

Make a float copy of the start so the caller's array is not changed, and so integer starts such as `3` become floats. With `steps = 0`, return the start unchanged. Raise `ValueError` for negative `steps`. The result has the shape of the start: a plain `float` for a number, an array otherwise.

## Why the learning rate matters

Too small and progress is slow. Too large and each step overshoots the bottom, bouncing from side to side or even diverging. The next problem explores exactly that.

## Works in any dimension

Nothing here depends on `x` being a single number. If `grad` returns an array of the same shape, every coordinate moves at once.

## Common mistakes

Stepping with plus instead of minus, which climbs the hill. Updating in place so the caller's array changes. Returning a zero-dimensional array instead of a float.
