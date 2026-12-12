import numpy as np


import numpy as np


def normalise_image(img, mean, std):
    img = np.asarray(img, dtype=float)
    mean = np.asarray(mean, dtype=float)
    std = np.asarray(std, dtype=float)
    img = img.reshape(img.shape + (1,) * (3 - img.ndim))
    x = img / 255.0
    x = (x - mean) / std
    return np.transpose(x, (2, 0, 1))
