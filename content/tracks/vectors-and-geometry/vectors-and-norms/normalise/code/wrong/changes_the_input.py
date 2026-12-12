import numpy as np


def normalise(v):
    if not isinstance(v, np.ndarray):
        v = np.array(v, dtype=float)
    length = np.sqrt(np.sum(v * v))
    if length == 0:
        raise ValueError("zero vector")
    v /= length
    return v
