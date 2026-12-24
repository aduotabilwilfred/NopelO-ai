import numpy as np


def nt_xent(z1, z2, tau=0.5):
    z = np.concatenate([np.asarray(z1, dtype=float), np.asarray(z2, dtype=float)])
    z = z / np.linalg.norm(z, axis=1, keepdims=True)
    n = len(z) // 2
    logits = z @ z.T / tau
    np.fill_diagonal(logits, -np.inf)
    partner = np.concatenate([np.arange(n, 2 * n), np.arange(n)])
    top = logits.max(axis=1, keepdims=True)
    log_sum = top[:, 0] + np.log(np.exp(logits - top).sum(axis=1))
    return float((log_sum - logits[np.arange(2 * n), partner])[:n].mean())
