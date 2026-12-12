import numpy as np


import numpy as np


def value_iteration(P, R, gamma, iters):
    P = np.asarray(P, dtype=float)
    R = np.asarray(R, dtype=float)
    S = P.shape[1]
    V = np.zeros(S)
    for _ in range(int(iters)):
        Q = R + gamma * np.einsum("ast,t->sa", P, V)
        V = Q.max(axis=1)
    Q = R + gamma * np.einsum("ast,t->sa", P, V)
    return V, Q.argmax(axis=1)
