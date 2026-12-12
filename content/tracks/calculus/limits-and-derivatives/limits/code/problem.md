Implement `limit_at(f, a, h=1e-6)`, a numerical limit of `f` as x approaches `a`.

    limit_at(lambda x: (x ** 2 - 1) / (x - 1), 1)   # about 2.0
    limit_at(lambda x: abs(x) / x, 0)               # None: the sides disagree

Look at `f(a - h)` and `f(a + h)`.

- If either value is not finite, or its size is above `1e8`, return `None`.
- If the two sides differ by more than `1e-3 * max(1, |left|, |right|)`, return `None`.
- Otherwise return the average of the two sides as a float.

## Constraints

- `f` is a function of one number. Never call `f(a)` itself: it may be undefined.
