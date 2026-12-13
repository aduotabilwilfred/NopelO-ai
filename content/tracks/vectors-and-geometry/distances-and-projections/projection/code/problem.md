Implement `project_onto(a, b)`: the vector projection of `a` onto `b`, that is `(a·b / b·b) * b`.

    project_onto(np.array([3., 4.]), np.array([2., 0.]))    # [3., 0.]

## Constraints

- `a` and `b` are 1-D arrays of the same non-zero length. Raise `ValueError` otherwise.
- Raise `ValueError` if `b` is the zero vector.
- Return an array of the same shape as `a`. Do not change the inputs.
