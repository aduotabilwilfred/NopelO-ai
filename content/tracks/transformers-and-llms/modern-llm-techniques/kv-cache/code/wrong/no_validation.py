import numpy as np


import numpy as np


def attend_with_cache(q, k_new, v_new, cache_k, cache_v):
    q = np.asarray(q, dtype=float)
    k_new = np.asarray(k_new, dtype=float)
    v_new = np.asarray(v_new, dtype=float)
    cache_k = np.asarray(cache_k, dtype=float)
    cache_v = np.asarray(cache_v, dtype=float)
    d = q.shape[0] if q.ndim == 1 else -1
    K = np.vstack([cache_k, k_new[None, :]])
    V = np.vstack([cache_v, v_new[None, :]])
    scores = K @ q / np.sqrt(d)
    scores = scores - scores.max()
    w = np.exp(scores)
    w = w / w.sum()
    return w @ V, K, V
