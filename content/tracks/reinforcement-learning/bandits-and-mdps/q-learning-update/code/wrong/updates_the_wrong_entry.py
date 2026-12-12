import numpy as np


import numpy as np


def q_learning_update(Q, s, a, r, s_next, alpha, gamma, done):
    Q = np.array(Q, dtype=float)
    if Q.ndim != 2:
        raise ValueError("Q must be a 2-D table (states, actions)")
    S, A = Q.shape
    for idx, hi in ((s, S), (s_next, S), (a, A)):
        if int(idx) != idx or not (0 <= idx < hi):
            raise ValueError("state or action out of range")
    if not (0.0 < alpha <= 1.0) or not (0.0 <= gamma <= 1.0):
        raise ValueError("need 0 < alpha <= 1 and 0 <= gamma <= 1")
    s, a, s_next = int(s), int(a), int(s_next)
    target = r if done else r + gamma * Q[s_next].max()
    Q[s_next, a] += alpha * (target - Q[s_next, a])
    return Q
