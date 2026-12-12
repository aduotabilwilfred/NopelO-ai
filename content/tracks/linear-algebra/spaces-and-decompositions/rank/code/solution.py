import numpy as np


def rank(A):
    M = np.array(A, dtype=float)
    if M.ndim != 2:
        raise ValueError("A must be 2-D")
    rows, cols = M.shape
    r = 0
    for c in range(cols):
        if r == rows:
            break
        p = r + int(np.argmax(np.abs(M[r:, c])))
        if abs(M[p, c]) <= 1e-10:
            continue
        M[[r, p]] = M[[p, r]]
        for i in range(r + 1, rows):
            M[i] -= (M[i, c] / M[r, c]) * M[r]
        r += 1
    return r
