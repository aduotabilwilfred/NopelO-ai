import numpy as np


import numpy as np


def project_onto(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    if a.ndim != 1 or a.shape != b.shape or a.size == 0:
        raise ValueError("a and b must be non-empty 1-D arrays of the same length")
    denom = float(b @ b)
    if denom == 0.0:
        raise ValueError("cannot project onto the zero vector")
    return (float(a @ b) / float(a @ a) ** 0.5) * b
