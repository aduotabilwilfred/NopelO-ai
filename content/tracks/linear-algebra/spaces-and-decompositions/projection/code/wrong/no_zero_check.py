import numpy as np


def project(b, a):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    with np.errstate(all='ignore'):
        return (float(np.sum(a * b)) / float(np.sum(a * a))) * a
