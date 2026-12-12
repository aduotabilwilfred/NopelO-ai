import numpy as np


import numpy as np


def normalise_image(img, mean, std):
    img = np.asarray(img, dtype=float)
    mean = np.asarray(mean, dtype=float)
    std = np.asarray(std, dtype=float)
    if img.ndim != 3:
        raise ValueError("img must have shape (H, W, C)")
    C = img.shape[2]
    if mean.shape != (C,) or std.shape != (C,) or np.any(std <= 0):
        raise ValueError("mean and std need one entry per channel, and std must be positive")
    x = img / 255.0
    x = (x - mean) / std
    return np.transpose(x, (2, 1, 0))
