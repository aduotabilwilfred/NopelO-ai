Implement `project(b, a)`, the projection of `b` onto `a`.

    project([2, 3], [4, 0])   # [2., 0.]

The result is `k * a`, where `k = (a · b) / (a · a)`.

## Constraints

- `a` and `b` are 1-D lists or arrays of the same length. Return a NumPy array of floats.
- Raise `ValueError` if the lengths differ, or if `a` is the zero vector.
- Do not use `@` or `np.dot` on whole arrays more than you need: element-wise products and sums are fine.
