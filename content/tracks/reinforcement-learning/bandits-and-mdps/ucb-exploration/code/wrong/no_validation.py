import numpy as np


import numpy as np


def ucb_action(q, n, t, c):
    q = np.asarray(q, dtype=float)
    n = np.asarray(n, dtype=float)
    untried = np.where(n == 0)[0]
    if len(untried) > 0:
        return int(untried[0])
    scores = q + c * np.sqrt(np.log(t) / n)
    return int(np.argmax(scores))
