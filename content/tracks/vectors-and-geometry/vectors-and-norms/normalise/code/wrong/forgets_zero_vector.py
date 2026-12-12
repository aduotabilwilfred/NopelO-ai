import numpy as np


def normalise(v):
    v = np.asarray(v, dtype=float)
    with np.errstate(all="ignore"):
        return v / np.sqrt(np.sum(v * v))
