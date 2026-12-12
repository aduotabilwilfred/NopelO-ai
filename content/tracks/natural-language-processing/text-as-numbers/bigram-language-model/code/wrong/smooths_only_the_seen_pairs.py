import numpy as np


import numpy as np


def bigram_probs(tokens, V, alpha=1.0):
    tokens = np.asarray(tokens)
    if tokens.ndim != 1 or not np.issubdtype(tokens.dtype, np.integer) or int(V) != V or V < 1:
        raise ValueError("tokens must be a 1-D array of integers and V a positive integer")
    if alpha < 0:
        raise ValueError("alpha must be non-negative")
    if tokens.size and (tokens.min() < 0 or tokens.max() >= V):
        raise ValueError("token ids must be in [0, V)")
    counts = np.zeros((V, V))
    for a, b in zip(tokens[:-1], tokens[1:]):
        counts[a, b] += 1.0
    probs = np.empty((V, V))
    for i in range(V):
        total = counts[i].sum() + alpha * V
        probs[i] = np.where(counts[i] > 0, counts[i] + alpha, 0.0) / (counts[i].sum() + alpha * (counts[i] > 0).sum() + 1e-300) if total > 0 else 1.0 / V
    return probs
