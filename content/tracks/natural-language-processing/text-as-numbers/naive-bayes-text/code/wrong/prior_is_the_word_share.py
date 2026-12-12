import numpy as np


import numpy as np


def multinomial_nb_predict(X_train, y_train, X_test, alpha=1.0):
    X_train = np.asarray(X_train, dtype=float)
    y_train = np.asarray(y_train)
    X_test = np.asarray(X_test, dtype=float)
    if X_train.ndim != 2 or X_test.ndim != 2 or y_train.ndim != 1 or X_train.shape[0] != y_train.shape[0] or X_train.shape[0] == 0:
        raise ValueError("X must be 2-D and y must be 1-D with the same number of rows")
    if X_train.shape[1] != X_test.shape[1] or np.any(X_train < 0) or np.any(X_test < 0) or alpha < 0:
        raise ValueError("counts must be non-negative and the vocabularies must match, alpha >= 0")
    classes = np.unique(y_train)
    V = X_train.shape[1]
    scores = np.zeros((X_test.shape[0], len(classes)))
    for j, c in enumerate(classes):
        Xc = X_train[y_train == c]
        log_prior = np.log(Xc.sum() / X_train.sum() if X_train.sum() else 1.0)
        word_counts = Xc.sum(axis=0) + alpha
        with np.errstate(divide="ignore"):
            log_like = np.log(word_counts / word_counts.sum())
        scores[:, j] = log_prior + np.where(X_test > 0, X_test * log_like, 0.0).sum(axis=1)
    return classes[np.argmax(scores, axis=1)]
