Implement `partial(f, point, i, h=1e-5)`, the partial derivative of `f` with respect to coordinate `i` at `point`.

    f = lambda v: v[0] ** 2 * v[1]
    partial(f, [2, 3], 0)   # about 12.0
    partial(f, [2, 3], 1)   # about 4.0

Nudge only coordinate `i` by `+h` and `-h`, then use the central difference `(f(up) - f(down)) / (2 * h)`.

## Constraints

- `f` takes a 1-D NumPy array and returns a number. `point` is a 1-D list or array.
- Use the `h` you are given.
- Raise `ValueError` if `point` is not 1-D, or if `i` is not between `0` and `len(point) - 1`. Negative `i` is not allowed.
- Do not change the array that was passed in. Return a plain `float`.
