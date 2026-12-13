## Approach: solve a quadratic built from trace and determinant

The eigenvalues of a 2×2 matrix are the roots of `λ² - trace·λ + det = 0`, so the quadratic formula gives them:

```
tr = A[0, 0] + A[1, 1]
det = A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0]
disc = tr * tr - 4 * det
root = np.sqrt(max(disc, 0.0))
return np.array([(tr + root) / 2, (tr - root) / 2])
```

## Check it on the example

For [[2, 1], [1, 2]]: the trace is 4 and the determinant is 3, so the discriminant is 16 - 12 = 4 and the roots are (4 ± 2) / 2, which are 3 and 1. Return the larger first.

## Complex eigenvalues

A rotation matrix has no real direction that it keeps, and its discriminant is negative. The problem asks for `None` in that case. Use the threshold `-1e-12` so a discriminant that is a rounding error below zero, such as for a matrix with a repeated eigenvalue, is still treated as zero and not as complex.

## Why max with 0

When the discriminant is a tiny negative number inside the tolerance, `np.sqrt` would give `nan`. Clamping to 0 gives the repeated root.

## Common mistakes

Returning the smaller one first. Forgetting the 4 in `tr² - 4·det`. Treating a tiny negative discriminant as complex.
