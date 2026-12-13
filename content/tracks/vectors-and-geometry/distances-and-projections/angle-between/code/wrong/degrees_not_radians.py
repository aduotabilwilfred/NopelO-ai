import numpy as np


import numpy as np


def angle_between(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    if a.ndim != 1 or a.shape != b.shape or a.size == 0:
        raise ValueError("a and b must be non-empty 1-D arrays of the same length")
    na = np.linalg.norm(a)
    nb = np.linalg.norm(b)
    if na == 0.0 or nb == 0.0:
        raise ValueError("the angle with a zero vector is undefined")
    cos = float(a @ b) / (na * nb)
    return float(np.degrees(np.arccos(np.clip(cos, -1.0, 1.0))))
