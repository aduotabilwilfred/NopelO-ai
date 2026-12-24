## Move the query out of the sum

Softmax ties every query to every key, so nothing can be shared. With φ(q) · φ(k), the query is a common factor and the sums become running totals.

```
S = np.cumsum(k[:, :, None] * V[:, None, :], axis=0)   # (T, d, m)
Z = np.cumsum(k, axis=0)                               # (T, d)
```

## The recurrent form

The step function keeps only the latest S and Z. Adding with `S = S + ...` instead of `S += ...` leaves the caller's old state intact, which matters when you branch, as in beam search.

## What you give up

The weights can no longer be as sharp as softmax makes them. That is the trade for a cost that does not grow with length.
