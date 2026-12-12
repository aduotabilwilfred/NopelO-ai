Implement `gradient_error(f, grad, point, h=1e-5)`, the relative error between a formula for the gradient and the numerical gradient.

    f = lambda v: v[0] ** 2 + v[1] ** 2
    gradient_error(f, lambda v: 2 * v, [1, 2])                   # about 0
    gradient_error(f, lambda v: np.array([2 * v[0], v[1]]), [1, 2])   # about 0.274

Compute the numerical gradient `n` with central differences (nudge one coordinate at a time). Call `grad(point)` to get the formula's gradient `a`. Return

    norm(a - n) / (norm(a) + norm(n))

or `0.0` if both gradients are zero.

## Constraints

- `f` takes a 1-D NumPy array and returns a number. `grad` takes a 1-D NumPy array and returns an array of the same length.
- Pass copies to `f` and `grad`, so neither can change `point`. Return a plain `float`.
