import numpy as np


import numpy as np


def gaussian_nb_predict(X_train, y_train, X_test):
    X_train = np.asarray(X_train, dtype=float)
    y_train = np.asarray(y_train)
    X_test = np.asarray(X_test, dtype=float)
    if X_train.ndim != 2 or X_test.ndim != 2 or y_train.ndim != 1:
        raise ValueError("X must be 2-D and y 1-D")
    classes = np.unique(y_train)
    scores = np.empty((len(X_test), len(classes)))
    for j, c in enumerate(classes):
        Xc = X_train[y_train == c]
        mu = Xc.mean(axis=0)
        var = Xc.var(axis=0) + 1e-9
        log_prior = np.log(len(Xc) / len(X_train))
        log_like = -0.5 * np.sum(np.log(2 * np.pi * var) + (X_test - mu) ** 2 / var, axis=1)
        scores[:, j] = log_prior + log_like
    return classes[np.argmax(scores, axis=1)]
