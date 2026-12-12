import numpy as np


def expectation_variance(values, probs):
    v = np.asarray(values, dtype=float)
    p = np.asarray(probs, dtype=float)
    mean = float(v @ p)
    return mean, float((v ** 2) @ p + mean ** 2)
