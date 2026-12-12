import numpy as np


import numpy as np


def grouped_query_attention(Q, K, V):
    Q = np.asarray(Q, dtype=float)
    K = np.asarray(K, dtype=float)
    V = np.asarray(V, dtype=float)
    h, d = Q.shape
    g = K.shape[0]
    group = h // g
    out = np.zeros((h, V.shape[2]))
    for i in range(h):
        j = i // group
        s = K[j] @ Q[i] / np.sqrt(d)
        s = s - s.max()
        w = np.exp(s)
        w = w / w.sum()
        out[i] = w @ V[j]
    return out
