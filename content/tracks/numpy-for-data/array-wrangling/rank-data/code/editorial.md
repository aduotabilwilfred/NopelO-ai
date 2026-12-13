## Approach: find where each value sits in the sorted list

The rank of a value is its position in the sorted data, counting from 1. With ties, every tied value gets the average of the positions they share. `searchsorted` on the sorted copy gives both ends of that block:

```
s = np.sort(x)
first = np.searchsorted(s, x, side="left")     # how many values are smaller
last  = np.searchsorted(s, x, side="right")    # how many are smaller or equal
return (first + 1 + last) / 2.0
```

The positions a value occupies run from `first + 1` to `last`, and the average of the two ends is the rank.

## Check it on the example

For [10, 20, 20, 30]: the value 10 has 0 below and 1 at or below, so its rank is `(0 + 1 + 1) / 2 = 1`. The two 20s have 1 below and 3 at or below, so each gets `(1 + 1 + 3) / 2 = 2.5`. The value 30 gets 4. The answer is [1, 2.5, 2.5, 4], in the order of `x`.

## Keeping the original order

The sorted copy is used only for lookup. The result is computed per element of `x`, so it lines up with the input with no need to undo a sort.

## Details that are tested

Raise `ValueError` unless `x` is a non-empty 1-D array of finite numbers. Do not change the input.

## Common mistakes

Giving ties different ranks. Ranking from 0. Returning the sorted order instead of the ranks of the original positions.
