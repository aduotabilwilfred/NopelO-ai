import numpy as np


def conv_output_size(n, k, stride=1, pad=0):
    for v in (n, k, stride, pad):
        if int(v) != v:
            raise ValueError("all arguments must be integers")
    n, k, stride, pad = int(n), int(k), int(stride), int(pad)
    if n < 1 or k < 1 or stride < 1 or pad < 0 or k > n + 2 * pad:
        raise ValueError("invalid sizes: the kernel must fit inside the padded input")
    return (n + 2 * pad) // stride - k // stride + 1
