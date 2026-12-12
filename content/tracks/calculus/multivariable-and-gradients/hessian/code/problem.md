Implement `hessian(f, point, h=1e-3)`, the numerical Hessian of `f` at `point`.

    f = lambda v: v[0] ** 2 + 3 * v[0] * v[1] + 2 * v[1] ** 2
    hessian(f, [1, 1])   # [[2., 3.], [3., 4.]]

Use the same formula for every entry, with `e_i` the vector that is `h` in coordinate `i` and zero elsewhere:

    H[i, j] = (f(x + e_i + e_j) - f(x + e_i - e_j) - f(x - e_i + e_j) + f(x - e_i - e_j)) / (4 * h * h)

## Constraints

- `f` takes a 1-D NumPy array and returns a number. Use the `h` you are given.
- Return an `(n, n)` array. Do not change the array that was passed in.
- Raise `ValueError` if `point` is not 1-D, or is empty.
