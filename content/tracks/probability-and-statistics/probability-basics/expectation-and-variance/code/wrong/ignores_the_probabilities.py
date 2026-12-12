import numpy as np


def expectation_variance(values, probs):
    v = np.asarray(values, dtype=float)
    return float(v.mean()), float(v.var())
