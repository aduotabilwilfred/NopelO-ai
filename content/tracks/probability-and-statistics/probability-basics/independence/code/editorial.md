## Approach: compare the joint table with what independence would predict

Two variables are independent when knowing one tells you nothing about the other. In a joint table, that means every cell equals its row total times its column total.

```
expected = np.outer(J.sum(axis=1), J.sum(axis=0))
return bool(np.all(np.abs(J - expected) <= tol))
```

`J.sum(axis=1)` gives the row totals, `J.sum(axis=0)` the column totals, and `np.outer` multiplies every pair.

## Check it on the examples

For [[0.12, 0.18], [0.28, 0.42]] the row totals are 0.3 and 0.7 and the column totals are 0.4 and 0.6. Their products give exactly the table, so the variables are independent. For [[0.4, 0.1], [0.1, 0.4]] the totals are all 0.5, so independence would need every cell to be 0.25, and it is not.

## Why a tolerance

Probabilities computed from data are only approximately equal to products. Accept a small absolute difference per cell instead of demanding exact equality.

## Validating

The table must be 2-D, non-negative, and add up to 1 within 1e-6. Raise `ValueError` otherwise. Return a plain `bool`.

## Independent is not uncorrelated... in general

Independent variables have zero correlation, but zero correlation does not guarantee independence. This check tests the stronger property.

## Common mistakes

Comparing against products of the first row and column only. Using a relative tolerance on cells near zero. Forgetting to validate the table adds to 1.
