import numpy as np


import numpy as np


def knn_predict(X_train, y_train, X_test, k):
    X_train = np.asarray(X_train, dtype=float)
    y_train = np.asarray(y_train)
    X_test = np.asarray(X_test, dtype=float)
    if X_train.ndim != 2 or X_test.ndim != 2 or y_train.ndim != 1:
        raise ValueError("X must be 2-D and y 1-D")
    if X_train.shape[0] != y_train.shape[0] or X_train.shape[1] != X_test.shape[1]:
        raise ValueError("shapes do not fit together")
    if not np.issubdtype(y_train.dtype, np.integer) or y_train.min() < 0:
        raise ValueError("labels must be non-negative integers")
    if not isinstance(k, (int, np.integer)) or k < 1 or k > X_train.shape[0]:
        raise ValueError("k must be an integer from 1 to the number of training points")
    out = np.empty(len(X_test), dtype=int)
    for i, x in enumerate(X_test):
        dist = np.sqrt(((X_train - x) ** 2).sum(axis=1))
        nearest = np.argsort(dist, kind="stable")[:k]
        out[i] = int(len(np.bincount(y_train[nearest])) - 1 - np.argmax(np.bincount(y_train[nearest])[::-1]))
    return out
