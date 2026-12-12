Implement `rank(A)`, the rank of a matrix, using Gaussian elimination.

    rank([[1, 2], [2, 4]])               # 1: the second row is twice the first
    rank([[1, 2, 3], [4, 5, 6], [7, 8, 9]])   # 2

Work down the columns. In each column pick the row with the largest absolute entry below the rows you have already used. If that entry is bigger than `1e-10` it is a pivot: count it, then subtract multiples of that row from the rows below to clear the column.

## Constraints

- `A` is a list of lists or a 2-D NumPy array of any shape. Return a plain `int`.
- Raise `ValueError` if `A` is not 2-D.
- Do not use `np.linalg.matrix_rank` or `np.linalg.svd`.
