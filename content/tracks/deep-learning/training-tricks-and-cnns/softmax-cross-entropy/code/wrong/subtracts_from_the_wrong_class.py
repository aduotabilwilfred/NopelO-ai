import numpy as np


import numpy as np


def softmax_cross_entropy(logits, y):
    logits = np.asarray(logits, dtype=float)
    y = np.asarray(y)
    if logits.ndim != 2 or y.ndim != 1 or logits.shape[0] != y.shape[0] or logits.shape[0] == 0:
        raise ValueError("logits must be (n, c) and y must be (n,)")
    if not np.issubdtype(y.dtype, np.integer) or y.min() < 0 or y.max() >= logits.shape[1]:
        raise ValueError("labels must be integers from 0 to c - 1")
    n = logits.shape[0]
    shifted = logits - logits.max(axis=1, keepdims=True)
    log_sum = np.log(np.exp(shifted).sum(axis=1, keepdims=True))
    log_probs = shifted - log_sum
    loss = -log_probs[np.arange(n), y].mean()
    grad = np.exp(log_probs)
    grad[np.arange(n), (y + 1) % logits.shape[1]] -= 1.0
    return float(loss), grad / n
