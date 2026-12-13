## Approach: Gaussian elimination, counting pivots

The rank is the number of independent rows. Gaussian elimination finds it: work down the columns, and in each one look for a usable pivot among the rows you have not used yet. A pivot is an entry bigger than a small tolerance. Count it, then subtract multiples of its row from the rows below to clear the column.

```
p = r + int(np.argmax(np.abs(M[r:, c])))
if abs(M[p, c]) <= 1e-10:
    continue                      # no pivot in this column
M[[r, p]] = M[[p, r]]             # bring the best row up
for i in range(r + 1, rows):
    M[i] -= (M[i, c] / M[r, c]) * M[r]
r += 1
```

## Why the largest entry

Picking the largest absolute value as the pivot keeps the divisions well behaved. Dividing by a tiny pivot would amplify rounding errors until a row that should be zero looks like a real one.

## Check it on the examples

[[1, 2], [2, 4]]: the second row is twice the first, so after clearing it becomes zeros and the rank is 1. For [[1, 2, 3], [4, 5, 6], [7, 8, 9]] the third row equals twice the second minus the first, so the rank is 2.

## Details that are tested

Work on a float copy so the input is not changed. A column with no pivot is skipped without using up a row. Stop once every row is used. Return a plain `int`.

## Common mistakes

Comparing to exactly 0 instead of a tolerance. Using a pivot from rows above the current one. Modifying the caller's matrix.
