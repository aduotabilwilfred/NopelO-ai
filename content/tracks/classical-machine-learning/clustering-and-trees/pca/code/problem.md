Implement `pca(X, n_components)` and return `(Z, ratio)`.

1. Centre the columns of `X` by subtracting their means.
2. Compute the covariance matrix `C = Xc.T @ Xc / (n - 1)`.
3. Take its eigenvalues and eigenvectors (`np.linalg.eigh`) and sort them from the largest eigenvalue to the smallest.
4. Fix the sign of each eigenvector so that its entry with the **largest absolute value is positive** (if two entries tie, use the first).
5. `Z = Xc @ V[:, :n_components]` is the projected data, shape `(n, n_components)`. `ratio` holds the first `n_components` values of `eigenvalues / sum(eigenvalues)`.

    X = np.array([[1., 2.], [3., 4.], [5., 6.]])
    Z, ratio = pca(X, 1)    # Z = [[-2.83], [0.], [2.83]], ratio = [1.]

## Constraints

- Clip tiny negative eigenvalues (rounding) to 0. If the total variance is 0, `ratio` is all zeros, never `nan`.
- Raise `ValueError` unless `X` is 2-D with at least 2 rows and `n_components` is an integer from 1 to `d`.
- Do not change `X`.
