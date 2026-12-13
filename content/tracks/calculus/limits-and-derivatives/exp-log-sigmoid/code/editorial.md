## Approach: the slope of the sigmoid, written so it cannot overflow

The sigmoid is `σ(x) = 1 / (1 + exp(-x))`, and its slope is `σ(x) * (1 - σ(x))`. At x = 0 the sigmoid is 0.5, so the slope is 0.25, the steepest point.

The direct formula has a trap: for a large negative `x`, `exp(-x)` is enormous and overflows to `inf`. Write the same slope using `e = exp(-|x|)`, which is never bigger than 1:

```
e = np.exp(-np.abs(x))
return e / (1 + e) ** 2
```

## Why this is the same number

The sigmoid is symmetric in a useful way: its slope at `x` equals its slope at `-x`. For positive `x`, `σ = 1 / (1 + e)` and `1 - σ = e / (1 + e)`, so the product is `e / (1 + e)²`. For negative `x` the roles swap and the product is the same. Using `|x|` covers both.

## Check it on the example

At x = 2, e = exp(-2), about 0.1353, so the slope is 0.1353 / 1.1353², which is about 0.105. At x = 1000 or -1000, e is essentially 0, so the answer is essentially 0, not `nan`.

## Why it matters

When the sigmoid is saturated its slope is nearly zero, so a network gets almost no learning signal through it. That is the vanishing gradient, and this function shows it in one line.

## Common mistakes

Computing `exp(-x)` directly for all `x`. Forgetting the square in the denominator. Returning a scalar when the input is an array.
