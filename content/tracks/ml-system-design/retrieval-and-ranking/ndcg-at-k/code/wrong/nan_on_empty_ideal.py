import numpy as np


def ndcg_at_k(relevances, k):
    rel = np.asarray(relevances, dtype=float)
    if rel.ndim != 1 or rel.size == 0 or np.any(rel < 0) or k < 1:
        raise ValueError("need a non-empty 1-D array of non-negative relevances and k >= 1")
    m = min(int(k), rel.size)
    discounts = 1.0 / np.log2(np.arange(2, m + 2))
    dcg = float((rel[:m] * discounts).sum())
    ideal = float((np.sort(rel)[::-1][:m] * discounts).sum())
    return dcg / ideal if ideal > 0 else float('nan')
