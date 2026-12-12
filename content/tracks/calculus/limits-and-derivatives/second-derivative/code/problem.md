Implement `second_derivative(f, x, h=1e-3)`, the numerical second derivative of `f` at `x`:

    second_derivative(lambda x: x ** 2, 5)   # about 2.0

    (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2

This is the change of the slope across a step of width `h`.

## Constraints

- `f` is any Python function of one number. `h` is a small positive number.
- Use the `h` you are given. Do not hard-code a step size.
