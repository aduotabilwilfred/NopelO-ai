Implement `gradient_descent(grad, x0, lr, steps)`. It starts at `x0` and takes `steps` steps, each moving `x` against the gradient: `x = x - lr * grad(x)`. Return the final `x`.

    grad = lambda x: 2 * x          # the slope of f(x) = x**2
    gradient_descent(grad, 3.0, 0.1, 2)   # 1.92

## Constraints

- `x0` is a number or a NumPy array. The result has the same shape as `x0`: a plain `float` for a number.
- `steps = 0` returns the start unchanged. Raise `ValueError` if `steps` is negative.
- Do not change the array that was passed in.
