import numpy as np


def l2_norm(v):
    return float(np.sum(np.abs(np.asarray(v, dtype=float))))
