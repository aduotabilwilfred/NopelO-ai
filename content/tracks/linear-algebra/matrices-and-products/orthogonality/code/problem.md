Implement `is_orthogonal(Q, tol=1e-8)`, which says whether a matrix is orthogonal.

A matrix `Q` is orthogonal when it is square and `Q.T @ Q` equals the identity.

    is_orthogonal([[0, -1], [1, 0]])   # True: a quarter turn
    is_orthogonal([[2, 0], [0, 2]])    # False: the columns are too long

## Constraints

- Return a plain `bool`.
- Compare with a tolerance: every entry of `Q.T @ Q` must be within `tol` of the identity. Rotations computed with sines and cosines are only almost exact.
- A matrix that is not square is never orthogonal: return `False`.
- `Q` is a list of lists or a 2-D NumPy array.
