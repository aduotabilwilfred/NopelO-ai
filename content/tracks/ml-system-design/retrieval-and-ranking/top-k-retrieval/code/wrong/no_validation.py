import numpy as np


def top_k(scores, k):
    s = np.asarray(scores, dtype=float)
    order = np.argsort(-s, kind="stable")
    return order[: int(k)].astype(int)
