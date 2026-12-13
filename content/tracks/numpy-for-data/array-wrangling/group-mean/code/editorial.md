## Approach: add up each group and count it, with bincount

To average by group, you need each group's total and its size. `np.bincount` counts how many times each integer appears, and with `weights` it adds the weights instead, so one call per quantity does the whole job with no loop:

```
sums = np.bincount(groups, weights=values, minlength=n_groups)
counts = np.bincount(groups, minlength=n_groups)
return np.divide(sums, counts, out=np.zeros(n_groups), where=counts > 0)
```

`minlength` makes sure the result has a slot for every group, even those at the end with no rows.

## Check it on the example

Values [1, 3, 5, 7] in groups [0, 0, 1, 1], with 3 groups. The sums are [4, 12, 0] and the counts are [2, 2, 0]. The means are [2, 6, 0]. The empty third group is 0.0 and not `nan`.

## Empty groups

Dividing 0 by 0 gives `nan`. `np.divide` with `where=counts > 0` and a zero `out` array leaves those slots at 0.

## Details that are tested

Raise `ValueError` if the arrays are not 1-D and equal in length, if `groups` are not integers in `[0, n_groups)`, or if `n_groups < 1`. The empty input is allowed.

## Common mistakes

Looping over rows. Forgetting `minlength`, so trailing empty groups are missing. Using a plain division and returning `nan`.
