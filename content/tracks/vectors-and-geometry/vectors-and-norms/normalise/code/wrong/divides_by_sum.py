import numpy as np


def normalise(v):
    v = np.asarray(v, dtype=float)
    total = np.sum(np.abs(v))
    if total == 0:
        raise ValueError("zero vector")
    return v / total
