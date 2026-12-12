import numpy as np


def project(b, a):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    if a.ndim != 1 or a.shape != b.shape:
        raise ValueError("a and b must be 1-D vectors of the same length")
    aa = float(np.sum(a * a))
    if aa == 0.0:
        raise ValueError("cannot project onto the zero vector")
    return (float(np.sum(a * b)) / aa) * a
