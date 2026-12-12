Implement `fit_line(x, y, lr=0.05, steps=2000)`. Fit `y = w * x + b` by gradient descent on the mean squared error, starting from `w = 0` and `b = 0`. Return `(w, b)`.

Each step computes `err = w * x + b - y`, then updates `w` with `2 * mean(err * x)` and `b` with `2 * mean(err)`, both scaled by `lr`. Update both numbers from the same errors.

    fit_line([0, 1, 2, 3, 4], [1, 3, 5, 7, 9])   # about (2.0, 1.0)

## Constraints

- `x` and `y` are 1-D, the same length, with at least 2 points. Otherwise raise `ValueError`.
- `steps = 0` returns `(0.0, 0.0)`.
- Return two plain floats. Do not change the inputs.
