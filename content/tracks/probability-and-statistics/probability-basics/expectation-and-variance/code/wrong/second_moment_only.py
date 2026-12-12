import numpy as np


def expectation_variance(values, probs):
    v = np.asarray(values, dtype=float)
    p = np.asarray(probs, dtype=float)
    return float(v @ p), float((v ** 2) @ p)
