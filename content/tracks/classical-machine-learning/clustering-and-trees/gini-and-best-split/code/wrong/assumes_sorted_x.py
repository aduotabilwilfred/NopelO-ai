import numpy as np


import numpy as np


def gini(y):
    y = np.asarray(y)
    if y.size == 0:
        return 0.0
    p = np.bincount(y) / y.size
    return float(1.0 - np.sum(p ** 2))


def best_split(x, y):
    x = np.asarray(x, dtype=float)
    y = np.asarray(y)
    if x.ndim != 1 or y.ndim != 1 or x.shape != y.shape:
        raise ValueError("x and y must be 1-D arrays of the same length")
    if not np.issubdtype(y.dtype, np.integer) or y.min() < 0:
        raise ValueError("labels must be non-negative integers")
    values = np.unique(x)
    if len(values) < 2:
        raise ValueError("need at least two different x values to split")
    best_t, best_score = None, np.inf
    for t in (values[:-1] + values[1:]) / 2.0:
        k = int(np.searchsorted(values, t))
        left, right = y[:k], y[k:]
        score = (len(left) * gini(left) + len(right) * gini(right)) / len(y)
        if score < best_score - 1e-12:
            best_t, best_score = float(t), float(score)
    return best_t, best_score
