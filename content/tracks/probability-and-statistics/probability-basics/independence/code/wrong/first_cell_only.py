import numpy as np


def is_independent(joint, tol=1e-9):
    J = np.asarray(joint, dtype=float)
    if J.ndim != 2 or (J < 0).any() or abs(J.sum() - 1) > 1e-6:
        raise ValueError('bad table')
    return bool(abs(J[0, 0] - J[0].sum() * J[:, 0].sum()) <= tol)
