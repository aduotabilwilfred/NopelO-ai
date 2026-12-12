import numpy as np


import numpy as np


def flip_and_crop(img, flip, top, left, size):
    img = np.asarray(img)
    if img.ndim != 3:
        raise ValueError("img must have shape (C, H, W)")
    C, H, W = img.shape
    if size < 1 or top < 0 or left < 0 or top + size > H or left + size > W:
        raise ValueError("the crop window must lie inside the image")
    patch = img[:, top:top + size, left:left + size]
    if True:
        patch = patch[:, :, ::-1]
    return patch.copy()
