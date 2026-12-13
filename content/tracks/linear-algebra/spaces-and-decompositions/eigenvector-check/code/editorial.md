## Approach: does A stretch v without turning it?

An eigenvector keeps its direction when the matrix acts on it, and only gets scaled: `A v = λ v`. To check a claimed pair, compute both sides and compare:

```
return bool(np.all(np.abs(A @ v - lam * v) <= tol))
```

## Check it on the examples

With A = [[2, 1], [1, 2]] and v = [1, 1], `A v` is [3, 3], which is 3 times v, so (v, 3) works. With lam = 2 the right side is [2, 2], which does not match, so it is False even though v is a genuine eigenvector for a different eigenvalue.

## The zero vector never counts

`A 0 = λ 0` is true for every λ, so it would pass the equation and tell you nothing. By definition an eigenvector is non-zero, so return `False` when `v` is all zeros.

## Why a tolerance

Eigenvectors that come out of a computation are only accurate to rounding error, so compare each entry within `tol` instead of with `==`.

## Details that are tested

Raise `ValueError` when the sizes do not fit. Return a plain Python `bool`.

## Common mistakes

Comparing direction only and ignoring the eigenvalue. Using `A.T` by mistake. Accepting the zero vector.
