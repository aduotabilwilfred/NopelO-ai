import numpy as np


def l2_norm(v):
    v = np.asarray(v, dtype=float)
    return float(np.sum(v * v))
