Implement `jacobian(f, point, h=1e-5)`, the numerical Jacobian of `f` at `point`.

    f = lambda v: np.array([v[0] * v[1], v[0] + v[1] ** 2])
    jacobian(f, [2, 3])   # [[3., 2.], [1., 6.]]

`f` takes a 1-D array of `n` numbers and returns a 1-D array of `m` numbers. The result has shape `(m, n)`. Column `j` is the central difference of `f` when only input `j` is nudged: `(f(up) - f(down)) / (2 * h)`.

## Constraints

- Use the `h` you are given. Do not change the array that was passed in.
- Raise `ValueError` if `point` is not 1-D, or is empty.
