import numpy as np


def cosine_similarity(a, b):
    a = np.asarray(a, dtype=float)
    b = np.asarray(b, dtype=float)
    if a.ndim != 1 or a.shape != b.shape:
        raise ValueError("a and b must be 1-D vectors of the same length")
    length_a = np.sqrt(np.sum(a * a))
    length_b = np.sqrt(np.sum(b * b))
    if length_a == 0 or length_b == 0:
        raise ValueError("cosine similarity is undefined for the zero vector")
    value = np.sum(a * b) / (length_a * length_b)
    return float(np.clip(value, -1.0, 1.0))
