import numpy as np


import numpy as np


def project_onto(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    denom = float(b @ b)
    if denom == 0.0:
        return np.zeros_like(a) * np.nan
    return (float(a @ b) / denom) * b
