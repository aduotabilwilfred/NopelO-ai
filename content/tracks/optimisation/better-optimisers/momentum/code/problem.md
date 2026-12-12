Implement `momentum_descent(grad, x0, lr, beta, steps)`. Start with a velocity of zero. Each step does `v = beta * v + grad(x)` and then `x = x - lr * v`. Return the final `x`.

    momentum_descent(lambda x: 2 * x, 1.0, 0.1, 0.5, 2)   # 0.54

## Constraints

- `x0` is a number or a NumPy array. The result has the same shape: a plain `float` for a number.
- Raise `ValueError` if `steps` is negative or `beta` is not in `[0, 1)`.
- `beta = 0` is plain gradient descent. Do not change the array that was passed in.
