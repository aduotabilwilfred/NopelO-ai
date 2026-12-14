import numpy as np


def in_batch_softmax_loss(U, V, temperature=1.0):
    U = np.asarray(U, dtype=float)
    V = np.asarray(V, dtype=float)
    if U.ndim != 2 or U.shape != V.shape or temperature <= 0:
        raise ValueError("need U and V of the same 2-D shape and temperature > 0")
    logits = U @ V.T / temperature
    shifted = logits - logits.max(axis=1, keepdims=True)
    logp = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
    return float(-np.mean(np.diag(logp)))
