Implement `matvec(A, x)`, the product of a matrix and a vector.

    matvec([[1, 2], [3, 4], [5, 6]], [10, 1])   # [12, 34, 56]

Entry `i` of the result is row `i` of `A` dotted with `x`.

## Constraints

- `A` has shape `(m, n)` and `x` has `n` entries. Return a 1-D NumPy array of `m` floats.
- Raise `ValueError` if `A` is not 2-D, `x` is not 1-D, or the sizes do not match.
- Do not use `@`, `np.dot`, `np.matmul` or `np.einsum`. Use a loop over the rows or an element-wise product and a sum.
