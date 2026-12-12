import numpy as np


import numpy as np


def im2col(x, k, stride=1):
    x = np.asarray(x, dtype=float)
    if x.ndim != 3 or int(k) != k or int(stride) != stride or k < 1 or stride < 1:
        raise ValueError("x must be (C, H, W), and k and stride positive integers")
    C, H, W = x.shape
    if k > H or k > W:
        raise ValueError("the kernel must fit inside the image")
    oh = (H - k) // stride + 1
    ow = (W - k) // stride + 1
    cols = np.empty((C * k * k, oh * ow))
    idx = 0
    for i in range(oh):
        for j in range(ow):
            patch = x[:, i * stride:i * stride + k, j * stride:j * stride + k]
            cols[:, idx] = patch.transpose(1, 2, 0).reshape(-1)
            idx += 1
    return cols
