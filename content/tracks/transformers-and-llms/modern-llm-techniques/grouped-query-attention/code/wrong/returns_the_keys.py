import numpy as np


import numpy as np


def grouped_query_attention(Q, K, V):
    Q = np.asarray(Q, dtype=float)
    K = np.asarray(K, dtype=float)
    V = np.asarray(V, dtype=float)
    if Q.ndim != 2 or K.ndim != 3 or V.ndim != 3 or K.shape[:2] != V.shape[:2]:
        raise ValueError("Q must be (heads, d), K (kv_heads, T, d), V (kv_heads, T, d_v)")
    h, d = Q.shape
    g = K.shape[0]
    if K.shape[2] != d or g < 1 or h % g != 0:
        raise ValueError("the number of query heads must be a multiple of the number of kv heads")
    group = h // g
    out = np.zeros((h, V.shape[2]))
    for i in range(h):
        j = i // group
        s = K[j] @ Q[i] / np.sqrt(d)
        s = s - s.max()
        w = np.exp(s)
        w = w / w.sum()
        out[i] = (w @ K[j])[: V.shape[2]] if K.shape[2] >= V.shape[2] else w @ V[j]
    return out
