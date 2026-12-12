import numpy as np


import numpy as np


def train_bigram(tokens, vocab_size, steps=200, lr=0.5):
    tokens = np.asarray(tokens)
    if tokens.ndim != 1 or tokens.shape[0] < 2 or vocab_size < 1 or steps < 0 or lr <= 0:
        raise ValueError("need at least two tokens and positive settings")
    if not np.issubdtype(tokens.dtype, np.integer) or tokens.min() < 0 or tokens.max() >= vocab_size:
        raise ValueError("tokens must be integers in [0, vocab_size)")
    xs, ys = tokens[:-1], tokens[1:]
    n = len(xs)
    W = np.random.default_rng(0).normal(size=(vocab_size, vocab_size)) * 0.1
    for _ in range(steps):
        z = W[xs]
        z = z - z.max(axis=1, keepdims=True)
        p = np.exp(z)
        p = p / p.sum(axis=1, keepdims=True)
        p[np.arange(n), ys] -= 1.0
        grad = np.zeros_like(W)
        np.add.at(grad, xs, p / n)
        W = W - lr * grad
    return W
