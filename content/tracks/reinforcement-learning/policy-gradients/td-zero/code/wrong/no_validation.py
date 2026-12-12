import numpy as np


import numpy as np


def td_zero_update(V, s, r, s_next, alpha, gamma, done):
    V = np.array(V, dtype=float)
    s, s_next = int(s), int(s_next)
    target = r + (0.0 if done else gamma * V[s_next])
    V[s] += alpha * (target - V[s])
    return V
