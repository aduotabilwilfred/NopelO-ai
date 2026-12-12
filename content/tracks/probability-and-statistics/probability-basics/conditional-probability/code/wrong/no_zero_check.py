import numpy as np


def conditional_probability(table, i, j):
    T = np.asarray(table, dtype=float)
    if T.ndim != 2 or (T < 0).any():
        raise ValueError('bad table')
    if not (0 <= i < T.shape[0] and 0 <= j < T.shape[1]):
        raise ValueError('index out of range')
    return float(T[i, j] / T[:, j].sum())
