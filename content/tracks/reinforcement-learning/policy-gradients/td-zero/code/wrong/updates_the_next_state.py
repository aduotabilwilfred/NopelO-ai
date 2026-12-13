import numpy as np


import numpy as np


def td_zero_update(V, s, r, s_next, alpha, gamma, done):
    V = np.array(V, dtype=float)
    if V.ndim != 1 or int(s) != s or int(s_next) != s_next or not (0 <= s < V.size) or not (0 <= s_next < V.size):
        raise ValueError("s and s_next must be valid state indices of a 1-D value table")
    if not 0.0 <= alpha <= 1.0 or not 0.0 <= gamma <= 1.0:
        raise ValueError("alpha and gamma must be in [0, 1]")
    s, s_next = int(s), int(s_next)
    target = r + (0.0 if done else gamma * V[s_next])
    V[s_next] += alpha * (target - V[s_next])
    return V
