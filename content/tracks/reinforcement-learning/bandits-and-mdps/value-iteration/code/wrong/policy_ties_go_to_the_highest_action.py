import numpy as np


import numpy as np


def value_iteration(P, R, gamma, iters):
    P = np.asarray(P, dtype=float)
    R = np.asarray(R, dtype=float)
    if P.ndim != 3 or P.shape[1] != P.shape[2] or R.shape != (P.shape[1], P.shape[0]):
        raise ValueError("P must be (A, S, S) and R must be (S, A)")
    if not (0.0 <= gamma < 1.0) or int(iters) != iters or iters < 0:
        raise ValueError("need 0 <= gamma < 1 and a non-negative integer number of iterations")
    if np.any(P < 0) or not np.allclose(P.sum(axis=2), 1.0, atol=1e-8):
        raise ValueError("every P[a, s] must be a probability distribution")
    S = P.shape[1]
    V = np.zeros(S)
    for _ in range(int(iters)):
        Q = R + gamma * np.einsum("ast,t->sa", P, V)
        V = Q.max(axis=1)
    Q = R + gamma * np.einsum("ast,t->sa", P, V)
    return V, Q.shape[1] - 1 - Q[:, ::-1].argmax(axis=1)
