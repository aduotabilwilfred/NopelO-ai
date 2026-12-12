import numpy as np


import numpy as np


def tf_idf(counts):
    X = np.asarray(counts, dtype=float)
    X = np.atleast_2d(X)
    N = X.shape[0]
    sums = X.sum(axis=1, keepdims=True)
    tf = np.divide(X, sums, out=np.zeros_like(X), where=sums > 0)
    df = (X > 0).sum(axis=0)
    idf = np.log((1.0 + N) / (1.0 + df)) + 1.0
    return tf * idf
