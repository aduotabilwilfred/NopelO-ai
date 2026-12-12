Implement `tf_idf(counts)`. `counts` is a matrix of shape `(N, V)`: `counts[i, j]` is how many times word `j` appears in document `i`.

- `tf = counts / counts.sum(axis=1)`, per row. A row that sums to 0 stays all zeros.
- `df[j]` is the number of documents with `counts[i, j] > 0`.
- `idf = ln((1 + N) / (1 + df)) + 1` (natural log).
- Return `tf * idf`, with shape `(N, V)`.

    tf_idf(np.array([[2., 0.], [1., 1.]]))    # [[1., 0.], [0.5, 0.7027]]

## Constraints

- Raise `ValueError` if `counts` is not a 2-D array with at least one row, or has a negative entry.
- Return a new array. Do not change the input.
