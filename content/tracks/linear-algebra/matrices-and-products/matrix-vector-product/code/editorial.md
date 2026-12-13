## Approach: one dot product per row

A matrix times a vector gives a new vector. Entry `i` is row `i` of the matrix multiplied element by element with `x`, then summed:

```
out = np.empty(A.shape[0])
for i in range(A.shape[0]):
    out[i] = np.sum(A[i] * x)
```

## Check it on the example

[[1, 2], [3, 4], [5, 6]] times [10, 1]: row one gives 1*10 + 2*1 = 12, row two 3*10 + 4*1 = 34, row three 56. A (3, 2) matrix turns a 2-entry vector into a 3-entry vector.

## Shapes

`A` is (m, n) and `x` has n entries, so the result has m entries. The number of columns of `A` must equal the length of `x`, otherwise raise `ValueError`. Also reject an `x` that is not 1-D.

## The picture

The same product can be read as mixing the columns of `A`: the result is x[0] times column 0, plus x[1] times column 1, and so on. It is the same arithmetic, seen another way, and it is how a layer of a neural network turns an input into an output.

## Common mistakes

Dotting columns instead of rows. Returning a 2-D array of shape (m, 1) instead of a 1-D array.
