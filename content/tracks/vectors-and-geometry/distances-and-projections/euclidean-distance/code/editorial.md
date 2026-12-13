## Approach: line the points up with broadcasting

We want every point in `X` compared with every point in `Y`. Give the arrays extra axes so NumPy lines them up as a grid:

```
diff = X[:, None, :] - Y[None, :, :]    # (N, 1, d) - (1, M, d) = (N, M, d)
return np.sqrt((diff ** 2).sum(axis=-1))   # (N, M)
```

`diff[i, j]` is the vector from `Y[j]` to `X[i]`. Squaring, summing over the last axis and taking the square root gives its length, which is the distance.

## Reading the shapes

`X[:, None, :]` has shape (N, 1, d) and `Y[None, :, :]` has shape (1, M, d). Where one side has size 1, NumPy stretches it to match the other, so the subtraction produces (N, M, d). Summing over `axis=-1` removes the d axis and leaves the (N, M) table.

## Edge cases

Both inputs must be 2-D and have the same number of columns, otherwise the subtraction would either fail or silently compare unrelated things. Raise `ValueError` up front.

## Memory

The intermediate array has N times M times d entries. That is fine for the sizes here. For very large tables, the usual trick is to expand the square as `|x|^2 + |y|^2 - 2 x.y` and use one matrix product, which avoids the big array but needs a little care with rounding.

## Common mistakes

Looping over rows in Python, which works but is far slower. Summing over the wrong axis and getting an (N, M) table of the wrong values, or an array of the wrong shape.
