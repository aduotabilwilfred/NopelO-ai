import numpy as np


import numpy as np


def kmeans(X, k, iters=10):
    X = np.asarray(X, dtype=float)
    if X.ndim != 2 or not isinstance(k, (int, np.integer)) or k < 1 or k > X.shape[0] or iters < 0:
        raise ValueError("need a 2-D X, an integer 1 <= k <= n and iters >= 0")
    centroids = X[:k].copy()
    for _ in range(iters):
        dist = ((X[:, None, :] - centroids[None, :, :]) ** 2).sum(axis=2)
        labels = np.argmin(dist, axis=1)
        new = centroids.copy()
        for c in range(k):
            members = X[labels == c]
            if len(members) > 0:
                new[c] = members.mean(axis=0)
        centroids = new
    return centroids, labels if iters > 0 else np.argmin(((X[:, None, :] - centroids[None, :, :]) ** 2).sum(axis=2), axis=1)
