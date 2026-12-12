Implement `identity(n)`, which returns the n by n identity matrix.

    identity(2)
    # [[1., 0.],
    #  [0., 1.]]

## Constraints

- `n` is an integer. Return a NumPy array of floats with shape `(n, n)`.
- Raise `ValueError` if `n` is less than 1.
- Do not use `np.eye` or `np.identity`. Start from zeros and set the diagonal.
