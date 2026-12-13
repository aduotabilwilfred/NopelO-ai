## Approach: count the negative curvatures

At a point where the gradient is zero, the Hessian tells you the shape of the surface. Its eigenvalues are the curvatures along special directions: positive means curving up, negative means curving down, near zero means flat. Counting the negative ones gives the number of directions you could still go downhill.

```
return int((np.linalg.eigvalsh(A) < -tol).sum())
```

## Check it on the examples

[[2, 0], [0, 3]] has eigenvalues 2 and 3, both positive: a minimum, zero downhill directions. [[1, 2], [2, 1]] has eigenvalues 3 and -1: a saddle, curving up one way and down the other, so one downhill direction. [[-2, 0], [0, -1]] has two negative eigenvalues: a maximum, two downhill directions.

## Why eigvalsh

The Hessian of a smooth function is symmetric. `eigvalsh` is built for symmetric matrices: it is faster, and it always returns real numbers in order, where a general eigenvalue routine could return tiny complex parts.

## The tolerance

An eigenvalue within `tol` of zero is a flat direction, not a downhill one, and rounding could make it slightly negative. Only values below `-tol` count.

## Details that are tested

Raise `ValueError` unless the matrix is square, non-empty and symmetric within 1e-8. Return a plain `int`.

## Why saddles matter

In high-dimensional problems such as neural networks, most zero-gradient points are saddles, not minima, and optimisers need to escape them.

## Common mistakes

Counting positive instead of negative eigenvalues. Using `np.linalg.eig` and getting complex output. Not allowing for a flat direction.
