import numpy as np


import numpy as np


def attend_with_cache(q, k_new, v_new, cache_k, cache_v):
    q = np.asarray(q, dtype=float)
    k_new = np.asarray(k_new, dtype=float)
    v_new = np.asarray(v_new, dtype=float)
    cache_k = np.asarray(cache_k, dtype=float)
    cache_v = np.asarray(cache_v, dtype=float)
    d = q.shape[0] if q.ndim == 1 else -1
    if q.ndim != 1 or k_new.shape != (d,) or v_new.ndim != 1 or not (np.all(np.isfinite(q)) and np.all(np.isfinite(k_new)) and np.all(np.isfinite(v_new))):
        raise ValueError("q and k_new must be (d,), v_new must be (d_v,), and all values finite")
    if cache_k.ndim != 2 or cache_v.ndim != 2 or cache_k.shape[1] != d or cache_v.shape != (cache_k.shape[0], v_new.shape[0]):
        raise ValueError("the cache does not fit the new vectors")
    K = np.vstack([cache_k, k_new[None, :]])
    V = np.vstack([cache_v, v_new[None, :]])
    scores = cache_k @ q / np.sqrt(d) if len(cache_k) else K @ q / np.sqrt(d)
    scores = scores - scores.max()
    w = np.exp(scores)
    w = w / w.sum()
    return (w @ (cache_v if len(cache_k) else V)), K, V
