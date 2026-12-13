## Approach: eigenvalues of A-transpose-A, then square roots

The singular values of `A` are the square roots of the eigenvalues of `M = A.T @ A`. `M` is symmetric and never has negative eigenvalues, which makes the square roots safe.

```
M = A.T @ A
tr = M[0, 0] + M[1, 1]
det = M[0, 0] * M[1, 1] - M[0, 1] * M[1, 0]
root = np.sqrt(max(tr * tr - 4 * det, 0.0))
lam = np.array([(tr + root) / 2, (tr - root) / 2])
return np.sqrt(np.clip(lam, 0.0, None))
```

## Check it on the example

For [[3, 0], [0, -2]], `A.T @ A` is [[9, 0], [0, 4]]. Its trace is 13 and its determinant is 36, so the discriminant is 169 - 144 = 25 and the eigenvalues are 9 and 4. The singular values are 3 and 2. The minus sign in `A` disappears, because singular values are lengths.

## Why clip

A rank-deficient matrix has an eigenvalue of exactly 0 in theory, but rounding can leave it at a tiny negative number like -1e-17, and the square root of that is `nan`. Clip those to 0 before the root. The same applies to the discriminant.

## What they mean

The singular values say how much the matrix stretches space along its principal directions. The largest is the most it can stretch any vector, and the ratio of largest to smallest tells you how badly the matrix is conditioned.

## Common mistakes

Returning the eigenvalues without the square root. Taking the root of a negative rounding error. Returning the smaller one first.
