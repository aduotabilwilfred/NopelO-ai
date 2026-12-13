## Approach: rows become columns

The transpose flips a matrix over its diagonal, so entry `(i, j)` moves to `(j, i)`. A matrix with m rows and n columns becomes one with n rows and m columns.

```
m, n = A.shape
out = np.empty((n, m))
for i in range(m):
    for j in range(n):
        out[j, i] = A[i, j]
```

## Check it on the example

[[1, 2, 3], [4, 5, 6]] is 2 by 3. Its transpose is 3 by 2: [[1, 4], [2, 5], [3, 6]]. The first row of the input becomes the first column of the output.

## Details that are tested

The result is a new array, so changing it does not change the input. Raise `ValueError` for anything that is not 2-D. Convert to float so integer input gives float output.

## Why it matters

`(A B).T` equals `B.T A.T`, with the order reversed. A great deal of linear algebra, including the dot product of two vectors as `x.T @ y`, rests on transposes.

## Common mistakes

Swapping the indices on the wrong side of the assignment, which copies instead of transposing. Creating the output with the input's shape instead of the swapped shape, which fails on non-square matrices.
