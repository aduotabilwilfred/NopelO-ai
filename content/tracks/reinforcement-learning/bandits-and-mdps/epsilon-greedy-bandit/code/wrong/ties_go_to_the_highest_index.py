import numpy as np


import numpy as np


def update_estimate(q, n, action, reward):
    q = np.array(q, dtype=float)
    n = np.array(n, dtype=float)
    if q.ndim != 1 or q.shape != n.shape:
        raise ValueError("q and n must be 1-D arrays of the same length")
    if int(action) != action or not (0 <= action < len(q)):
        raise ValueError("action out of range")
    action = int(action)
    n[action] += 1.0
    q[action] += (reward - q[action]) / n[action]
    return q, n


def epsilon_greedy(q, epsilon, u, r):
    q = np.asarray(q, dtype=float)
    if q.ndim != 1 or q.size == 0:
        raise ValueError("q must be a non-empty 1-D array")
    if not (0.0 <= epsilon <= 1.0):
        raise ValueError("epsilon must be in [0, 1]")
    if int(r) != r or not (0 <= r < len(q)):
        raise ValueError("r must be a valid arm index")
    if u < epsilon:
        return int(r)
    return int(len(q) - 1 - np.argmax(q[::-1]))
