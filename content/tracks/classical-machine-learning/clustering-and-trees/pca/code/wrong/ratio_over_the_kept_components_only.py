import numpy as np


import numpy as np


def pca(X, n_components):
    X = np.asarray(X, dtype=float)
    if X.ndim != 2 or X.shape[0] < 2 or not isinstance(n_components, (int, np.integer)) or not 1 <= n_components <= X.shape[1]:
        raise ValueError("need a 2-D X with at least 2 rows and 1 <= n_components <= d")
    Xc = X - X.mean(axis=0)
    cov = Xc.T @ Xc / (X.shape[0] - 1)
    vals, vecs = np.linalg.eigh(cov)
    order = np.argsort(vals)[::-1]
    vals, vecs = np.clip(vals[order], 0.0, None), vecs[:, order]
    for j in range(vecs.shape[1]):
        if vecs[np.argmax(np.abs(vecs[:, j])), j] < 0:
            vecs[:, j] = -vecs[:, j]
    total = vals.sum()
    ratio = vals / vals[:n_components].sum() if vals[:n_components].sum() > 0 else np.zeros_like(vals)
    return Xc @ vecs[:, :n_components], ratio[:n_components]
