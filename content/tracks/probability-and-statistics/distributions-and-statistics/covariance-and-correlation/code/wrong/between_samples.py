import numpy as np


def correlation_matrix(X):
    return np.corrcoef(np.asarray(X, dtype=float))
