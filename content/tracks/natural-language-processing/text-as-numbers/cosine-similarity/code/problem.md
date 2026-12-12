Implement `cosine_similarity_matrix(X)`. `X` has shape `(n, d)`, one document vector per row. Return the `(n, n)` matrix whose entry `[i, j]` is the cosine similarity of rows `i` and `j`.

A row of all zeros has no direction: its similarity with every row, including itself, is `0`.

    cosine_similarity_matrix(np.array([[1., 0.], [1., 1.]]))    # [[1., 0.7071], [0.7071, 1.]]

## Constraints

- Raise `ValueError` if `X` is not 2-D or has no rows.
- The result must be finite and every entry must lie in `[-1, 1]`. Do not change the input.
