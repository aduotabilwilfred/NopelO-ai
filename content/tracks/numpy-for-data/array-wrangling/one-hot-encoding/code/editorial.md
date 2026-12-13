## Approach: make a zero table, then set one entry per row

One-hot encoding turns a class label into a vector with a single 1. Make a table of zeros with one row per label and one column per class, then set the right column in each row in a single indexing step:

```
out = np.zeros((labels.size, n_classes))
out[np.arange(labels.size), labels] = 1.0
```

The two index arrays pair up: row `i` gets column `labels[i]`.

## Check it on the example

Labels [2, 0, 1] with 3 classes. Row 0 has its 1 in column 2, row 1 in column 0, row 2 in column 1:

```
[[0, 0, 1],
 [1, 0, 0],
 [0, 1, 0]]
```

## Why not just use the label as a number

A model that sees "class 2" as the number 2 would think it is twice class 1 and between 1 and 3. One-hot vectors make every class equally different from every other.

## Details that are tested

Raise `ValueError` if `labels` is not a 1-D integer array, if any label is outside `[0, n_classes)` (negative labels are not valid, since they would index from the end), or if `n_classes < 1`. Return floats.

## Common mistakes

Allowing negative labels, which silently set the wrong column. Building the table with a Python loop. Returning integers.
