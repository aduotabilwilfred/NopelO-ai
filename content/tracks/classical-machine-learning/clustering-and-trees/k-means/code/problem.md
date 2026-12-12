Implement `kmeans(X, k, iters=10)` and return `(centroids, labels)`.

1. The initial centroids are the **first `k` rows** of `X`.
2. Repeat `iters` times: assign every point to its nearest centroid by squared Euclidean distance (ties go to the lower centroid index), then replace each centroid by the mean of the points assigned to it. A centroid with no points **keeps its old position**.
3. After the last round, assign every point to its nearest centroid once more and return the centroids (shape `(k, d)`) and the labels (shape `(n,)`, integers).

    X = np.array([[0.], [2.], [10.], [12.]])
    kmeans(X, 2, iters=2)    # centroids [[1.], [11.]], labels [0, 0, 1, 1]

With `iters = 0` the centroids are the first `k` rows and the labels follow them.

## Constraints

- Raise `ValueError` if `X` is not 2-D, if `k` is not an integer from 1 to the number of rows, or if `iters < 0`.
- Never return `nan`, even when a cluster is empty. Do not change `X`.
