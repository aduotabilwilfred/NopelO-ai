import numpy as np


def standardise_split(train, test):
    train = np.asarray(train, dtype=float)
    test = np.asarray(test, dtype=float)
    mu = train.mean(axis=0)
    sd = train.std(axis=0)
    return (train - mu) / sd, (test - mu) / sd
