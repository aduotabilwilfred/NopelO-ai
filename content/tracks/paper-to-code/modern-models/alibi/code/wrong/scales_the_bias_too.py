import numpy as np


def alibi_slopes(n):
    return 2.0 ** (-8.0 * np.arange(1, n + 1) / n)


def alibi_attention(q, k, v):
    n, T, d = q.shape
    pos = np.arange(T)
    distance = pos[:, None] - pos[None, :]
    scores = (q @ k.transpose(0, 2, 1) - alibi_slopes(n)[:, None, None] * distance) / np.sqrt(d)
    scores = np.where(distance < 0, -np.inf, scores)
    e = np.exp(scores - scores.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True) @ v
