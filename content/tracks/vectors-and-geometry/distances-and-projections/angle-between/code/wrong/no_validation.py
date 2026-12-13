import numpy as np


import numpy as np


def angle_between(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    na = np.linalg.norm(a)
    nb = np.linalg.norm(b)
    cos = float(a @ b) / (na * nb)
    return float(np.arccos(np.clip(cos, -1.0, 1.0)))
