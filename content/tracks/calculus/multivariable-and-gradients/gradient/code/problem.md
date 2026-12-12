Implement `gradient(f, point, h=1e-5)`, the numerical gradient of `f` at `point`.

    f = lambda v: v[0] ** 2 + v[1] ** 2
    gradient(f, [1, 2])   # about [2., 4.]

Return a NumPy array with one partial derivative per coordinate, each from a central difference.

## Constraints

- `f` takes a 1-D NumPy array and returns a number. `point` is a 1-D list or array.
- Use the `h` you are given. Do not change the array that was passed in.
- Raise `ValueError` if `point` is not 1-D, or is empty.
