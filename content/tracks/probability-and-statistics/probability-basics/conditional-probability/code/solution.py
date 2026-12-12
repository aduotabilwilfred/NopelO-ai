import numpy as np


def conditional_probability(table, i, j):
    T = np.asarray(table, dtype=float)
    if T.ndim != 2 or (T < 0).any():
        raise ValueError("table must be a 2-D array of non-negative numbers")
    if not (0 <= i < T.shape[0] and 0 <= j < T.shape[1]):
        raise ValueError("index out of range")
    total = T[:, j].sum()
    if total == 0:
        raise ValueError("column j has no cases")
    return float(T[i, j] / total)
