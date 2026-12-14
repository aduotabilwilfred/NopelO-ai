import numpy as np


def _fnv1a(token):
    h = 2166136261
    for b in token.encode("utf-8"):
        h = ((h ^ b) * 16777619) & 0xFFFFFFFF
    return h


def hash_features(tokens, n_buckets):
    out = np.zeros(int(n_buckets))
    for t in tokens:
        out[_fnv1a(t) % int(n_buckets)] += 1.0
    return out
