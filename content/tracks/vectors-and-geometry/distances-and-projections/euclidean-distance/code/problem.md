Implement `pairwise_distances(X, Y)`. `X` has shape `(N, d)` and `Y` has shape `(M, d)`. Return the `(N, M)` table whose entry `[i, j]` is the Euclidean distance between `X[i]` and `Y[j]`.

    pairwise_distances(np.array([[0., 0.]]), np.array([[3., 4.], [1., 0.]]))    # [[5., 1.]]

## Constraints

- Raise `ValueError` if either input is not 2-D, or if they have a different number of columns.
- Do not change the inputs.
