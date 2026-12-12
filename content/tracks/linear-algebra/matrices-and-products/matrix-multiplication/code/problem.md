Implement `matmul(A, B)`, the product of two matrices.

    matmul([[1, 2], [3, 4]], [[0, 1], [1, 0]])   # [[2, 1], [4, 3]]

Entry `(i, j)` of the result is row `i` of `A` dotted with column `j` of `B`.

## Constraints

- `A` has shape `(m, n)` and `B` has shape `(n, p)`. Return a NumPy array of floats with shape `(m, p)`.
- Raise `ValueError` if either input is not 2-D, or the inner sizes do not match.
- Do not use `@`, `np.dot`, `np.matmul` or `np.einsum`.
