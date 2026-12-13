## Approach: subtract the mean, divide by the spread, per column

Standardising puts every column on the same scale, with mean 0 and standard deviation 1, so no feature dominates just because its numbers are bigger.

```
mean = X.mean(axis=0)
std = X.std(axis=0)                 # population: divides by N
safe = np.where(std > 0, std, 1.0)
return (X - mean) / safe
```

`axis=0` works down each column. Broadcasting then lines up the `(d,)` mean and spread with the `(N, d)` matrix.

## Check it on the example

Column 0 is [1, 3], with mean 2 and standard deviation 1, so it becomes [-1, 1]. Column 1 is [10, 10], with mean 10 and standard deviation 0. It becomes [0, 0], not `nan`.

## The constant column

Dividing by a standard deviation of 0 would give `nan` or `inf`. Swapping in 1.0 for the divisor wherever the spread is 0 leaves those columns at exactly 0, since `X - mean` is 0 there.

## Population standard deviation

NumPy's `std` divides by `N` by default (`ddof=0`), which is what the problem asks for. Using `ddof=1` would give slightly different numbers.

## Details that are tested

Raise `ValueError` unless `X` is a non-empty 2-D array. Return a new array of the same shape and leave `X` unchanged.

## Common mistakes

Standardising rows instead of columns. Using the sample standard deviation. Dividing by zero for a flat column.
