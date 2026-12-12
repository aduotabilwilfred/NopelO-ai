import numpy as np


import numpy as np


def train_bigram(tokens, vocab_size, steps=200, lr=0.5):
    tokens = np.asarray(tokens)
    xs, ys = tokens[:-1], tokens[1:]
    n = len(xs)
    W = np.zeros((vocab_size, vocab_size))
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
