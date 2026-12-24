import numpy as np


def standardise_split(train, test):
    train = np.asarray(train, dtype=float)
    test = np.asarray(test, dtype=float)
    both = np.vstack([train, test])
    mu = both.mean(axis=0)
    sd = both.std(axis=0)
    sd = np.where(sd == 0, 1.0, sd)
    return (train - mu) / sd, (test - mu) / sd
