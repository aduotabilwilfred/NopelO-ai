import numpy as np


import numpy as np


def sarsa_update(Q, s, a, r, s_next, a_next, alpha, gamma, done):
    Q = np.array(Q, dtype=float)
    idx = (s, a, s_next, a_next)
    if Q.ndim != 2 or any(int(v) != v for v in idx):
        raise ValueError("Q must be a 2-D table and the indices integers")
    if not (0 <= s < Q.shape[0] and 0 <= s_next < Q.shape[0] and 0 <= a < Q.shape[1] and 0 <= a_next < Q.shape[1]):
        raise ValueError("state or action index out of range")
    if not 0.0 <= alpha <= 1.0 or not 0.0 <= gamma <= 1.0:
        raise ValueError("alpha and gamma must be in [0, 1]")
    s, a, s_next, a_next = (int(v) for v in idx)
    target = r + (0.0 if done else gamma * Q[s_next, a_next])
    Q[s_next, a_next] += alpha * (target - Q[s_next, a_next])
    return Q
