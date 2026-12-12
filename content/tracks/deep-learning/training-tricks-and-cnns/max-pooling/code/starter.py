import numpy as np


def max_pool2d(x, size):
    # the maximum of every size x size block
    raise NotImplementedError


def max_pool_backward(x, size, dout):
    # the gradient goes to the first maximum of each block
    raise NotImplementedError
