import numpy as np


def cosine_similarity(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    if a.shape != b.shape or a.size == 0:
        raise ValueError("bad shapes")
    length_a = np.sqrt(np.sum(a * a))
    if length_a == 0:
        raise ValueError("zero vector")
    return float(np.sum(a * b) / length_a)
