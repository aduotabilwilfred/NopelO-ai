import numpy as np


def normalise(v):
    v = np.asarray(v, dtype=float)
    length = float(np.sqrt(np.sum(v * v)))
    if length == 0:
        raise ValueError("zero vector")
    return length
