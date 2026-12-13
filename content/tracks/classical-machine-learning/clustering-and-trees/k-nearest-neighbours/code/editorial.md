## Approach: find the k closest training points and let them vote

K-nearest neighbours has no training step. To classify a point, measure its distance to every training point, take the `k` closest, and return their most common label.

```
dist = np.sqrt(((X_train - x) ** 2).sum(axis=1))
nearest = np.argsort(dist, kind="stable")[:k]
label = np.argmax(np.bincount(y_train[nearest]))
```

## Check it on the example

Training points 1, 2, 6, 7, 8 with labels 0, 0, 1, 1, 1, and a query at 4 with k = 3. The distances are 3, 2, 2, 3, 4. The two closest are the points at 2 and 6. The third place is a tie between 1 and 7, both at distance 3, and the stable sort keeps the earlier training point, 1. The votes are 0, 1, 0, so the answer is 0.

## The two tie rules

If distances tie, the earlier training point wins, which a stable sort guarantees. If the votes tie, return the smaller label, which `np.argmax` on `np.bincount` does, since it returns the first maximum.

## Details that are tested

Labels must be non-negative integers (so `bincount` works). `k` must be an integer from 1 to the number of training points. Raise `ValueError` for mismatched shapes. Return an integer array with one label per test row.

## Choosing k

A small `k` follows the data closely and can chase noise. A large `k` smooths too much. Odd values avoid ties in two-class problems.

## Common mistakes

Using the default (unstable) sort, which can break ties differently. Using squared distance for the vote ordering without noticing it is equivalent but the tie behaviour must match. Forgetting that features on large scales dominate the distance.
