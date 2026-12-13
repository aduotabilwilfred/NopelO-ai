## Approach: an embedding is a table lookup

A model cannot do arithmetic on token ids directly. An embedding matrix `E` has one row per token, and looking up the ids just picks those rows:

```
return E[ids].copy()
```

Row `i` of the result is the vector for `ids[i]`. These vectors are learned, so tokens used in similar ways end up with similar vectors.

## Check it on the example

With `E = [[1, 0], [0, 1], [2, 3]]` and ids [2, 0], the result is rows 2 and 0: [[2, 3], [1, 0]].

## Negative ids

NumPy accepts `E[-1]` and returns the last row, which would silently hide a bug. Check the range yourself and raise `ValueError` for any id below 0 or at or above `len(E)`.

## Copy

Fancy indexing already returns a new array, but an explicit `.copy()` makes the intent clear: changing the result must never change the table.

## Details that are tested

`E` must be 2-D, and `ids` must be a 1-D sequence of integers. An empty `ids` gives an array of shape `(0, d)`, which needs special handling because an empty list has no integer type. Raise `ValueError` for anything else.

## Common mistakes

Allowing negative ids. Forgetting the empty case. Returning a view that shares memory with `E`.
