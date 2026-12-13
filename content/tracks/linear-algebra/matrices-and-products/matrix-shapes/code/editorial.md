## Approach: count rows, then count the entries in one row

A matrix is a list of rows. The number of rows is the length of the list, and the number of columns is the length of any row, provided all rows are the same length.

```
rows = list(A)
widths = {len(row) for row in rows}
return (len(rows), widths.pop())
```

For [[1, 2, 3], [4, 5, 6]] that is (2, 3).

## Ragged input

If rows have different lengths, it is not a matrix. Collecting the lengths in a set makes this easy: more than one distinct length means raise `ValueError`.

## Other inputs to reject

An empty list has no rows to measure. A flat list like [1, 2, 3] has entries that are numbers, not rows, so `np.ndim(row) != 1` catches it. Return two plain Python `int`s, not NumPy integers.

## Why this matters

Almost every bug in matrix code is a shape mismatch. Get used to writing the shape of each array next to it, for example (N, d), and checking it before you multiply.

## Common mistakes

Reading the width from the first row only and missing a ragged row later. Returning (columns, rows) the wrong way round.
