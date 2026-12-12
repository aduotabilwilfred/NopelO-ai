import numpy as np


import numpy as np


def evaluate_policy(P, R, gamma):
    P = np.asarray(P, dtype=float)
    R = np.asarray(R, dtype=float)
    if not (0.0 <= gamma < 1.0):
        raise ValueError("gamma must be in [0, 1)")
    if np.any(P < 0) or not np.allclose(P.sum(axis=1), 1.0, atol=1e-8):
        raise ValueError("each row of P must be a probability distribution")
    S = P.shape[0]
    return np.linalg.solve(np.eye(S) - gamma * P, R)
