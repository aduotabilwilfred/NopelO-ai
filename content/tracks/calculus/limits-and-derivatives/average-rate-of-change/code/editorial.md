## Approach: rise over run

The average rate of change between two points is the change in the output divided by the change in the input. It is the slope of the straight line through `(a, f(a))` and `(b, f(b))`.

```
return (f(b) - f(a)) / (b - a)
```

For f(x) = x² between 1 and 3: f(3) - f(1) = 9 - 1 = 8, over a run of 2, so the answer is 4.

## Order does not matter

If `b` is smaller than `a`, both the top and the bottom change sign, and the signs cancel. You get the same number either way, so no special case is needed.

## The one bad input

If `a == b` the run is zero and the division is undefined. Raise `ValueError` before dividing.

## Where this goes next

Shrink the gap between `a` and `b` towards zero and the average rate turns into the derivative, the slope at a single point. Every numerical derivative in this track is this formula with a very small gap.

## Common mistakes

Dividing by `a - b` while subtracting in the other order, which flips the sign. Forgetting that `f` is a function to call, not a number.
