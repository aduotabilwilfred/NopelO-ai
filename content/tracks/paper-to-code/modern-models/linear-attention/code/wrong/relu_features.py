import numpy as np


def _phi(x):
    x = np.asarray(x, dtype=float)
    return np.maximum(x, 0) + 1e-6


def linear_attention(Q, K, V):
    q, k, V = _phi(Q), _phi(K), np.asarray(V, dtype=float)
    S = np.cumsum(k[:, :, None] * V[:, None, :], axis=0)
    Z = np.cumsum(k, axis=0)
    return np.einsum("td,tdm->tm", q, S) / (q * Z).sum(axis=1, keepdims=True)


def linear_attention_step(q, k, v, state=None):
    fq, fk = _phi(q), _phi(k)
    S, Z = state if state is not None else (0.0, 0.0)
    S, Z = S + np.outer(fk, v), Z + fk
    return fq @ S / (fq @ Z), (S, Z)
