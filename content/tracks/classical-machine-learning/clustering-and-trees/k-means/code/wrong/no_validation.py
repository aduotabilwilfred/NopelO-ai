import numpy as np


import numpy as np


def kmeans(X, k, iters=10):
    X = np.asarray(X, dtype=float)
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
    dist = ((X[:, None, :] - centroids[None, :, :]) ** 2).sum(axis=2)
    return centroids, np.argmin(dist, axis=1)
