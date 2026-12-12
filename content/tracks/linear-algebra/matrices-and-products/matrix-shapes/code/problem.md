Implement `matrix_shape(A)`, which returns the shape of a matrix as a tuple `(rows, columns)`.

    matrix_shape([[1, 2, 3], [4, 5, 6]])   # (2, 3)
    matrix_shape([[7], [8], [9]])          # (3, 1)

## Constraints

- `A` is a list of lists or a 2-D NumPy array.
- Raise `ValueError` if `A` is not 2-D, or if its rows have different lengths.
- Return a tuple of two plain `int`s.
- Do not use `A.shape` or `np.shape`. Count the rows and the entries in a row yourself.
