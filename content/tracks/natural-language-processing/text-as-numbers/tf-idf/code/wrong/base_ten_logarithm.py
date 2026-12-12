import numpy as np


import numpy as np


def tf_idf(counts):
    X = np.asarray(counts, dtype=float)
    if X.ndim != 2 or X.shape[0] < 1 or np.any(X < 0):
        raise ValueError("counts must be a non-negative (documents, words) matrix")
    N = X.shape[0]
    sums = X.sum(axis=1, keepdims=True)
    tf = np.divide(X, sums, out=np.zeros_like(X), where=sums > 0)
    df = (X > 0).sum(axis=0)
    idf = np.log10((1.0 + N) / (1.0 + df)) + 1.0
    return tf * idf
