import numpy as np


def expectation_variance(values, probs):
    v = np.asarray(values, dtype=float)
    p = np.asarray(probs, dtype=float)
    if v.ndim != 1 or v.size == 0 or v.shape != p.shape:
        raise ValueError("values and probs must be non-empty 1-D arrays of the same length")
    if (p < 0).any() or abs(p.sum() - 1) > 1e-9:
        raise ValueError("probs must be non-negative and add up to 1")
    mean = float(v @ p)
    variance = float(((v - mean) ** 2) @ p)
    return mean, variance
