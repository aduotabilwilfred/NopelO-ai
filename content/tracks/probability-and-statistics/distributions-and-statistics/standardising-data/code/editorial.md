## Approach: subtract the mean, divide by the standard deviation

Standardising puts every column on the same scale: mean 0 and standard deviation 1. That stops a column measured in thousands from drowning out one measured in fractions when you compare or train on them.

```
std = A.std(axis=0)
return (A - A.mean(axis=0)) / std
```

`axis=0` means one mean and one standard deviation per column, and broadcasting applies them to every row.

## Check it on the example

The column [1, 3, 5] has mean 3 and population standard deviation about 1.633, giving [-1.2247, 0, 1.2247]. The column [10, 20, 30] is a rescaled copy, so it standardises to the same numbers.

## The constant column

If every value in a column is equal, the standard deviation is 0 and the division gives `nan`. The problem asks for zeros in that column. Swap the zero for 1 before dividing: the numerator is already 0, so the result is 0.

```
safe = np.where(std == 0, 1.0, std)
```

## Details that are tested

NumPy's `std` divides by `n`, the population version, which is what is wanted here. Return a new array and never change the input. Reject empty or non-2-D input with `ValueError`.

## A practical note

When preparing training data, compute the mean and standard deviation on the training set only, then reuse them for new data. Standardising each set separately would move the goalposts.

## Common mistakes

Standardising rows instead of columns. Letting a constant column produce `nan`. Changing the original array in place.
