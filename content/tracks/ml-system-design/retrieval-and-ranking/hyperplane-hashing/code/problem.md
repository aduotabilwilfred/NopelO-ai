Implement `hash_codes(X, planes)`.

- `X` has shape `(n, d)` and `planes` has shape `(b, d)`.
- Bit `j` of vector `i` is 1 when `X[i] . planes[j] > 0` (strictly above 0), else 0.
- The code is `sum_j bit_j * 2**j`. Return an integer array of shape `(n,)`.

    hash_codes([[2, -1], [-1, 3], [1, 1]], [[1, 0], [0, 1]])    # [1, 2, 3]

## Constraints

- Raise `ValueError` if `X` or `planes` is not 2-D, if their last dimensions differ, or if `b` is 0 or above 30.
