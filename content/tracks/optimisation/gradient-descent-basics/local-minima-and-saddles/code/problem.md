Implement `count_downhill_directions(H, tol=1e-9)`. Given the Hessian `H` at a point where the gradient is zero, return how many of its eigenvalues are below `-tol`: the number of directions in which the surface still curves downward.

    count_downhill_directions([[2, 0], [0, 3]])    # 0  (a minimum)
    count_downhill_directions([[1, 2], [2, 1]])    # 1  (a saddle: eigenvalues 3 and -1)
    count_downhill_directions([[-2, 0], [0, -1]])  # 2  (a maximum)

Use `np.linalg.eigvalsh`, which is meant for symmetric matrices.

## Constraints

- `H` must be a square, symmetric matrix (within `1e-8`). Otherwise raise `ValueError`.
- Eigenvalues within `tol` of zero do not count.
- Return a plain `int`.
