Implement `average_rate(f, a, b)`, the average rate of change of the function `f` between `a` and `b`.

    average_rate(lambda x: x ** 2, 1, 3)   # 4.0

The answer is `(f(b) - f(a)) / (b - a)`.

## Constraints

- `f` is any Python function of one number. `a` and `b` are numbers.
- `b` may be smaller than `a`. The answer is the same either way.
- Raise `ValueError` if `a == b`, because the run would be zero.
