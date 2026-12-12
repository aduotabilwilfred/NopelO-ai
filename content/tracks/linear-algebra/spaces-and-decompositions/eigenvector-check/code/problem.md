Implement `is_eigenvector(A, v, lam, tol=1e-8)`, which says whether `v` is an eigenvector of `A` with eigenvalue `lam`.

    is_eigenvector([[2, 1], [1, 2]], [1, 1], 3)   # True
    is_eigenvector([[2, 1], [1, 2]], [1, 1], 2)   # False: wrong eigenvalue

## Constraints

- Return a plain `bool`.
- The zero vector is never an eigenvector: return `False`.
- `A v` must match `lam * v` entry by entry, within `tol`.
- `A` is a 2-D array, and `v` a 1-D array with matching size. Raise `ValueError` if the sizes do not match.
