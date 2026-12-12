import numpy as np


import numpy as np


def ucb_action(q, n, t, c):
    q = np.asarray(q, dtype=float)
    n = np.asarray(n, dtype=float)
    if q.ndim != 1 or q.shape != n.shape or q.size == 0:
        raise ValueError("q and n must be non-empty 1-D arrays of the same length")
    if t < 1 or c < 0 or np.any(n < 0):
        raise ValueError("need t >= 1, c >= 0 and non-negative counts")
    untried = np.where(n == 0)[0]
    if len(untried) > 0:
        return int(untried[0])
    scores = q + c * np.sqrt(np.log(n + 1.0) / n)
    return int(np.argmax(scores))
