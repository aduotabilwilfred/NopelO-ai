Implement `standardise(X)`, which rescales every column of a data table to mean 0 and standard deviation 1.

    X = [[1, 10], [3, 20], [5, 30]]
    standardise(X)   # each column becomes [-1.2247, 0, 1.2247]

For each column compute `(value - column mean) / column std`, where the standard deviation divides by `n` (the population version, NumPy's default).

## Constraints

- `X` has shape `(samples, features)`. Raise `ValueError` if it is not 2-D or has no rows or no columns.
- A column whose values are all equal has standard deviation 0. Return zeros for that column, not `nan`.
- Return a new float array of the same shape. Do not change the array that was passed in.
