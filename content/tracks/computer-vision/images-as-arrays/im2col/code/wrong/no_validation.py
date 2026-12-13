import numpy as np


import numpy as np


def im2col(x, k, stride=1):
    x = np.asarray(x, dtype=float)
    x = x.reshape((1,) * (3 - x.ndim) + x.shape)
    C, H, W = x.shape
    oh = (H - k) // stride + 1
    ow = (W - k) // stride + 1
    cols = np.empty((C * k * k, oh * ow))
    idx = 0
    for i in range(oh):
        for j in range(ow):
            patch = x[:, i * stride:i * stride + k, j * stride:j * stride + k]
            cols[:, idx] = patch.reshape(-1)
            idx += 1
    return cols
