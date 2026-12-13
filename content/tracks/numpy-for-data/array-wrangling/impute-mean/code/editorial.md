## Approach: find each column's mean without the missing values

Missing values are `nan`, and any sum containing one is `nan`. So replace them by 0 for the sum, and count only the real entries:

```
missing = np.isnan(X)
counts = (~missing).sum(axis=0)
sums = np.where(missing, 0.0, X).sum(axis=0)
means = np.divide(sums, counts, out=np.zeros(d), where=counts > 0)
return np.where(missing, means[None, :], X)
```

The last line picks the column mean wherever a value was missing, and keeps the original everywhere else.

## Check it on the example

Column 0 has the real values 1 and 3, so its mean is 2. Column 1 has 4 and 8, so its mean is 6. The result is [[1, 6], [3, 4], [2, 8]]. Observed values stay as they were.

## A column with no data

If every entry in a column is `nan`, there is nothing to average. The `where=counts > 0` leaves a 0 mean, so that column is filled with 0.0, and the result has no `nan` left.

## Details that are tested

Work on a copy, using `np.array(X, dtype=float)`. Raise `ValueError` unless `X` is a non-empty 2-D array.

## Common mistakes

Using `np.mean`, which returns `nan`. Using `np.nanmean`, which warns on an all-`nan` column. Overwriting observed values with the mean.
