## Approach: assign, average, repeat

K-means finds `k` group centres. Start with guesses, then alternate two steps: assign every point to its nearest centre, then move each centre to the mean of its points.

```
dist = ((X[:, None, :] - centroids[None, :, :]) ** 2).sum(axis=2)   # (n, k)
labels = np.argmin(dist, axis=1)
for c in range(k):
    members = X[labels == c]
    if len(members) > 0:
        new[c] = members.mean(axis=0)
```

## Check it on the example

Points 0, 2, 10, 12 with k = 2 and starting centres 0 and 2. Round one: 0 goes to the first centre; 2, 10 and 12 go to the second, so the centres become 0 and 8. Round two: 0 and 2 are now closer to 0 (2 is 2 from 0 and 6 from 8), so the centres become 1 and 11. The labels are [0, 0, 1, 1].

## The rules that make the result exact

The starting centres are the first `k` rows, so the answer does not depend on a random seed. Ties go to the lower centre index, which `np.argmin` does by default. A centre with no points keeps its old position, which avoids the `nan` that the mean of an empty group would give.

## The final assignment

After the last update, assign the points once more, so the returned labels match the returned centres. With `iters = 0` this means the labels follow the first `k` rows.

## Why it is not always the best answer

K-means only finds a local optimum, and a poor start can give poor clusters. Real implementations run it several times from different starts.

## Common mistakes

Returning the labels from before the last centre update. Dividing by zero for an empty cluster. Changing `X` while updating.
