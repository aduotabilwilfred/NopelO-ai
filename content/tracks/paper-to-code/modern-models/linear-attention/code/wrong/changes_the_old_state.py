import numpy as np


def _phi(x):
    x = np.asarray(x, dtype=float)
    return np.where(x > 0, x + 1, np.exp(np.minimum(x, 0)))


def linear_attention(Q, K, V):
    q, k, V = _phi(Q), _phi(K), np.asarray(V, dtype=float)
    S = np.cumsum(k[:, :, None] * V[:, None, :], axis=0)
    Z = np.cumsum(k, axis=0)
    return np.einsum("td,tdm->tm", q, S) / (q * Z).sum(axis=1, keepdims=True)


def linear_attention_step(q, k, v, state=None):
    fq, fk = _phi(q), _phi(k)
    S, Z = state if state is not None else (0.0, 0.0)
    if state is None:
        S, Z = np.outer(fk, v), fk
    else:
        S += np.outer(fk, v)
        Z += fk
    return fq @ S / (fq @ Z), (S, Z)
