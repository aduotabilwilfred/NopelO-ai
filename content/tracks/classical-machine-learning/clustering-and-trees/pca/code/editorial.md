## Approach: find the directions where the data varies most

PCA rotates the data so the first axis captures as much variation as possible, the second as much of what is left, and so on. Keep the first few and you have a compressed version of the data.

```
Xc = X - X.mean(axis=0)
cov = Xc.T @ Xc / (n - 1)
vals, vecs = np.linalg.eigh(cov)
```

The eigenvectors of the covariance matrix are the new axes, and each eigenvalue is the variance along its axis. Sort them from largest to smallest.

## Check it on the example

The points (1, 2), (3, 4), (5, 6) lie on a straight line. After centring they are (-2, -2), (0, 0), (2, 2). All the variance is along one direction, so the first component has ratio 1, and the projected values are -2.83, 0 and 2.83 (the distances along the line).

## Fixing the sign

An eigenvector and its negative are equally valid, and `eigh` may return either. To make the answer repeatable, flip each eigenvector so its largest-magnitude entry is positive.

## Edge cases

Rounding can leave an eigenvalue slightly negative, such as -1e-17, so clip at 0. If the total variance is 0, the ratio would divide by zero, so return zeros instead.

## Details that are tested

`ratio[k]` is the share of variance in component `k`. Raise `ValueError` unless `X` is 2-D with at least 2 rows and `n_components` is an integer between 1 and the number of columns. Do not change `X`.

## Common mistakes

Forgetting to centre. Dividing by `n` where `n - 1` is specified. Using `eig` rather than `eigh`, which can return complex numbers. Not sorting the eigenvalues.
