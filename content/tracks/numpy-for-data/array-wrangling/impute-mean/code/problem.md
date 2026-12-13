Implement `impute_mean(X)`. `X` is a 2-D float array in which missing values are `nan`. Return a copy in which every `nan` is replaced by the mean of the non-`nan` entries of its column. A column that is entirely `nan` is filled with `0.0`. Observed values are left unchanged.

    impute_mean(np.array([[1., np.nan], [3., 4.], [np.nan, 8.]]))    # [[1., 6.], [3., 4.], [2., 8.]]

## Constraints

- Raise `ValueError` if `X` is not a non-empty 2-D array.
- Do not change the input. The result must contain no `nan`.
