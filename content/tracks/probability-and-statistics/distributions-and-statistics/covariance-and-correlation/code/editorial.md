## Approach: standardise each column, then average the products

Correlation says how strongly two columns move together, on a scale from -1 to 1. Centre each column by subtracting its mean, scale it by its standard deviation, and the correlation of two columns is the average product of their standardised values:

```
Z = (A - A.mean(axis=0)) / A.std(axis=0)
corr = Z.T @ Z / n
```

`Z.T @ Z` has an entry for every pair of columns, so one matrix product fills the whole table.

## Check it on the example

Columns [1, 2, 3, 4] and [2, 1, 4, 3] both have mean 2.5. The centred products add up to 3, and each column has squared distances adding to 5, so the correlation is 3 / 5 = 0.6. The diagonal is always 1, since a column is perfectly correlated with itself.

## The constant column

A column that never changes has standard deviation 0, so dividing by it gives `nan`. Its correlation with anything is undefined, so raise `ValueError`.

## Staying in range

Rounding can push an entry to 1.0000000000000002. Clip the result to [-1, 1] so it is always a valid correlation.

## Details that are tested

Use the population standard deviation (NumPy's default) in both places so the two `n`s match. Require at least 2 samples. Do not change the input.

## Common mistakes

Mixing the sample and population standard deviation, which scales the answer. Forgetting to centre. Correlating rows instead of columns.
