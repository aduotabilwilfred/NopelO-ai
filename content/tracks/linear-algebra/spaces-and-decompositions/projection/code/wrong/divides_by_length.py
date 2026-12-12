import numpy as np


def project(b, a):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    return (float(np.sum(a * b)) / float(np.sqrt(np.sum(a * a)))) * a
