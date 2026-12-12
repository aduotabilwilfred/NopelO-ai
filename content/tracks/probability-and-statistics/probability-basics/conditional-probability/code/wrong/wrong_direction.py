import numpy as np


def conditional_probability(table, i, j):
    T = np.asarray(table, dtype=float)
    return float(T[i, j] / T[i, :].sum())
