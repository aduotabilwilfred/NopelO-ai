## Approach: how fast is the slope changing

The second derivative is the change in the slope. Take the slope just right of `x`, the slope just left of it, and see how much it changed over the gap. Combining the two slopes gives one tidy formula:

```
return (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2
```

For f(x) = x² at x = 5 with h = 1e-3, the result is about 2, which is the true second derivative.

## Where the formula comes from

The slope on the right is `(f(x + h) - f(x)) / h` and on the left it is `(f(x) - f(x - h)) / h`. Subtract them and divide by `h` once more, and the middle terms combine into `-2 f(x)`.

## Why h is larger here

You subtract three nearly equal numbers and then divide by `h²`, so rounding error is magnified by about `1 / h²`. With `h = 1e-5` that is a factor of 10^10 and the answer would be mostly noise. A default around 1e-3 balances step error against rounding.

## What it tells you

A positive second derivative means the curve bends upward, like the bottom of a bowl, and a negative one means it bends downward. Optimisation uses this to tell a minimum from a maximum.

## Common mistakes

Dividing by `h` instead of `h ** 2`. Writing `f(x)` once instead of twice in the middle term. Using a tiny `h` and getting noise.
