import numpy as np


def mixup_batch(X, labels, alpha, rng):
    X = np.asarray(X, dtype=float)
    labels = np.asarray(labels)
    lam = float(rng.beta(alpha, alpha)) if alpha > 0 else 1.0
    perm = rng.permutation(len(X))
    return lam * X + (1 - lam) * X[perm], labels, labels[rng.permutation(len(X))], lam


def mixup_loss(logits, y_a, y_b, lam):
    z = np.asarray(logits, dtype=float)
    z = z - z.max(axis=1, keepdims=True)
    logp = z - np.log(np.exp(z).sum(axis=1, keepdims=True))
    rows = np.arange(len(z))
    return float(-(lam * logp[rows, y_a] + (1 - lam) * logp[rows, y_b]).mean())
