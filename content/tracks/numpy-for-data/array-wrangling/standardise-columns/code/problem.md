Implement `standardise_columns(X)`. `X` has shape `(N, d)`. Return an array of the same shape in which every column has mean `0` and (population) standard deviation `1`.

A column with standard deviation `0` becomes all zeros.

    standardise_columns(np.array([[1., 10.], [3., 10.]]))    # [[-1., 0.], [1., 0.]]

## Constraints

- Use the population standard deviation (`ddof=0`).
- Raise `ValueError` if `X` is not a non-empty 2-D array. Do not change the input.
