import numpy as np


import numpy as np


def _check(x, size):
    x = np.asarray(x, dtype=float)
    if x.ndim != 2:
        raise ValueError("x must be 2-D")
    if int(size) != size or size < 1 or size > x.shape[0] or size > x.shape[1]:
        raise ValueError("size must be an integer that fits inside x")
    return x


def max_pool2d(x, size):
    x = _check(x, size)
    oh, ow = x.shape[0] // size, x.shape[1] // size
    out = np.zeros((oh, ow))
    for i in range(oh):
        for j in range(ow):
            out[i, j] = x[i * size:(i + 1) * size, j * size:(j + 1) * size].max()
    return out


def max_pool_backward(x, size, dout):
    x = _check(x, size)
    dout = np.asarray(dout, dtype=float)
    oh, ow = x.shape[0] // size, x.shape[1] // size
    if dout.shape != (oh, ow):
        raise ValueError("dout has the wrong shape")
    dx = np.zeros_like(x)
    for i in range(oh):
        for j in range(ow):
            block = x[i * size:(i + 1) * size, j * size:(j + 1) * size]
            a, b = np.unravel_index(block.size - 1 - np.argmax(block[::-1, ::-1]), block.shape)
            dx[i * size + a, j * size + b] += dout[i, j]
    return dx
