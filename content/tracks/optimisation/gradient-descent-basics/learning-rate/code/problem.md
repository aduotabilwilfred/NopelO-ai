Implement `steps_to_converge(h, lr, x0=1.0, tol=1e-3, max_steps=1000)`. It runs gradient descent on `f(x) = 0.5 * h * x**2`, whose slope is `h * x`, starting at `x0`.

Return the number of steps until `abs(x) < tol`. Return `0` if the start already satisfies that. Return `-1` if it has not happened within `max_steps` steps.

    steps_to_converge(1.0, 0.5)    # 10  (x halves each step)
    steps_to_converge(1.0, 2.0)    # -1  (x flips sign and never shrinks)

## Constraints

- Raise `ValueError` if `h`, `lr` or `tol` is not positive.
- A run that zig-zags across zero and shrinks (such as `lr = 1.5` with `h = 1`) still counts as converging.
