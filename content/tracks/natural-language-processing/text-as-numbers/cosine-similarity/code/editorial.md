## Approach: normalise every row, then take dot products

Cosine similarity measures the angle between two vectors, ignoring their length. For unit vectors it is just the dot product. So scale each row to length 1, and one matrix product gives every pair at once:

```
norms = np.linalg.norm(X, axis=1, keepdims=True)
unit = np.divide(X, norms, out=np.zeros_like(X), where=norms > 0)
sim = unit @ unit.T
```

Entry `[i, j]` is the similarity of documents `i` and `j`.

## Check it on the example

The rows [1, 0] and [1, 1] have lengths 1 and `sqrt(2)`. The unit vectors are [1, 0] and [0.707, 0.707]. Their dot product is 0.707, and each row with itself is 1.

## Zero rows

A row of all zeros has no direction, and dividing by its length would give `nan`. The `where=norms > 0` leaves such a row at zeros, so its similarity with everything, itself included, is 0.

## Clipping

Rounding can push a value like 1.0000000000000002 just outside [-1, 1]. `np.clip` brings it back, as the problem requires.

## Details that are tested

Raise `ValueError` if `X` is not 2-D or has no rows. The result must be finite. Do not change `X`.

## Common mistakes

Dividing by the norm with no guard for zero. Using `X @ X.T` without normalising, which rewards long documents. Normalising columns instead of rows.
