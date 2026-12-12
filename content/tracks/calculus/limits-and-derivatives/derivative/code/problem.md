Implement `derivative(f, x, h=1e-5)`, the numerical derivative of `f` at `x`, using the **central difference**:

    derivative(lambda x: x ** 2, 3)   # about 6.0

    (f(x + h) - f(x - h)) / (2 * h)

Looking a step each way cancels most of the error that a one-sided step would leave.

## Constraints

- `f` is any Python function of one number. `h` is a small positive number.
- Use the `h` you are given. Do not hard-code a step size.
