import numpy as np


def normalise(v):
    v = np.asarray(v, dtype=float)
    if v.ndim != 1:
        raise ValueError("v must be a 1-D vector")
    length = np.sqrt(np.sum(v * v))
    if length == 0:
        raise ValueError("cannot normalise the zero vector")
    return v / length
