import numpy as np


def _fnv1a(token):
    h = 2166136261
    for b in token.encode("utf-8"):
        h = ((h ^ b) * 16777619) & 0xFFFFFFFF
    return h


def hash_features(tokens, n_buckets):
    if n_buckets < 1:
        raise ValueError("n_buckets must be at least 1")
    out = np.zeros(int(n_buckets))
    for t in tokens:
        out[(_fnv1a(t) + 1) % int(n_buckets)] += 1.0
    return out
