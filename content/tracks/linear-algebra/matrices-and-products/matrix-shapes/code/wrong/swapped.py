import numpy as np


def matrix_shape(A):
    A = np.asarray(A)
    return (A.shape[1], A.shape[0])
