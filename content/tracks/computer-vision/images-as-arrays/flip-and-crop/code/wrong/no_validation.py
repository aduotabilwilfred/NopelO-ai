import numpy as np


import numpy as np


def flip_and_crop(img, flip, top, left, size):
    img = np.asarray(img)
    if img.ndim != 3:
        raise ValueError("img must have shape (C, H, W)")
    C, H, W = img.shape
    patch = img[:, top:top + size, left:left + size]
    if flip:
        patch = patch[:, :, ::-1]
    return patch.copy()
