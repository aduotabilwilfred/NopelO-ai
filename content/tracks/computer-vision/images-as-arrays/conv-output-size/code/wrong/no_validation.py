import numpy as np


def conv_output_size(n, k, stride=1, pad=0):
    n, k, stride, pad = int(n), int(k), int(stride), int(pad)
    return (n + 2 * pad - k) // stride + 1
