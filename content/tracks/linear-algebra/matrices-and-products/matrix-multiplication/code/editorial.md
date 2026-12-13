## Approach: each entry is a row dotted with a column

Entry `(i, j)` of the product is row `i` of `A` multiplied element by element with column `j` of `B`, then summed. Build the result one entry at a time:

```
out = np.empty((A.shape[0], B.shape[1]))
for i in range(A.shape[0]):
    for j in range(B.shape[1]):
        out[i, j] = np.sum(A[i] * B[:, j])
```

## Reading the shapes

`A` is (m, n) and `B` is (n, p). The inner sizes must match so each row of `A` and column of `B` have the same length. The outer sizes give the result's shape, (m, p). Raise `ValueError` if the inner sizes differ.

## Check it on the example

[[1, 2], [3, 4]] times [[0, 1], [1, 0]]: entry (0, 0) is 1*0 + 2*1 = 2, entry (0, 1) is 1*1 + 2*0 = 1. The second matrix swaps columns, so the result is [[2, 1], [4, 3]].

## Things to remember

Matrix multiplication is not commutative: `A @ B` and `B @ A` usually differ, and one may not even exist. It is associative, which is why a chain of layers in a network can be multiplied in any grouping.

## Common mistakes

Multiplying element by element, which gives a different operation. Taking `B[j]` (a row) instead of `B[:, j]` (a column). Allocating the result with the wrong shape.
