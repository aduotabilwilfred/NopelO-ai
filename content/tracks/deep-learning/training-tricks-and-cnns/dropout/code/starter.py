import numpy as np


def dropout_forward(x, p, u):
    # keep where u >= p, rescale by 1 / (1 - p)
    raise NotImplementedError


def dropout_backward(dout, mask, p):
    # same mask, same scale
    raise NotImplementedError
