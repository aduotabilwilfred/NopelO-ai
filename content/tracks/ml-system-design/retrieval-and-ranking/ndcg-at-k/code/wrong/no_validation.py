import numpy as np


def ndcg_at_k(relevances, k):
    rel = np.asarray(relevances, dtype=float)
    m = min(int(k), rel.size)
    discounts = 1.0 / np.log2(np.arange(2, m + 2))
    dcg = float((rel[:m] * discounts).sum())
    ideal = float((np.sort(rel)[::-1][:m] * discounts).sum())
    return dcg / ideal if ideal > 0 else 0.0
