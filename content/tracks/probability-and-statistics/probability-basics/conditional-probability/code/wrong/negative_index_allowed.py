import numpy as np


def conditional_probability(table, i, j):
    T = np.asarray(table, dtype=float)
    if T.ndim != 2 or (T < 0).any():
        raise ValueError('bad table')
    if i >= T.shape[0] or j >= T.shape[1]:
        raise ValueError('index out of range')
    total = T[:, j].sum()
    if total == 0:
        raise ValueError('empty column')
    return float(T[i, j] / total)
