import numpy as np


import numpy as np


def sarsa_update(Q, s, a, r, s_next, a_next, alpha, gamma, done):
    Q = np.array(Q, dtype=float)
    idx = (s, a, s_next, a_next)
    if Q.ndim != 2 or any(int(v) != v for v in idx):
        raise ValueError("Q must be a 2-D table and the indices integers")
    s, a, s_next, a_next = (int(v) for v in idx)
    target = r + (0.0 if done else gamma * Q[s_next, a_next])
    Q[s, a] += alpha * (target - Q[s, a])
    return Q
