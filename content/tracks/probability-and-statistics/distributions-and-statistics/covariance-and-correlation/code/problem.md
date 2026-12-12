Implement `correlation_matrix(X)`, the matrix of correlations between the columns of a data table.

    X = [[1, 2], [2, 1], [3, 4], [4, 3]]
    correlation_matrix(X)   # [[1.0, 0.6], [0.6, 1.0]]

Entry `[i, j]` is the correlation of column `i` with column `j`. Centre each column, scale it by its standard deviation, then take the average of products: `Z.T @ Z / n`. The diagonal is always 1.

## Constraints

- `X` has shape `(samples, features)` with at least 2 samples. Otherwise raise `ValueError`.
- Raise `ValueError` if any column is constant, because its correlation is undefined.
- Return a `(features, features)` array with every entry between −1 and 1. Do not change the array that was passed in.
