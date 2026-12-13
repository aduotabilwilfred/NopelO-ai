## Approach: add up the diagonal

The trace of a square matrix is the sum of the entries on its main diagonal, `A[0, 0] + A[1, 1] + ...`.

```
total = 0.0
for i in range(A.shape[0]):
    total += A[i, i]
return float(total)
```

For [[2, 9], [7, 5]] that is 2 + 5 = 7. The off-diagonal 9 and 7 play no part.

## Details that are tested

The matrix must be square, so raise `ValueError` when the rows and columns differ. Return a plain float.

## Why it is worth knowing

The trace equals the sum of the eigenvalues, which is the reason the eigenvalue formula for a 2×2 matrix starts from `trace` and `det`. It is also unchanged when you rotate your coordinates, so it describes the matrix itself and not how you wrote it down.

## Common mistakes

Summing every entry. Summing the anti-diagonal. Not checking that the matrix is square, and reading past the end of a short row.
