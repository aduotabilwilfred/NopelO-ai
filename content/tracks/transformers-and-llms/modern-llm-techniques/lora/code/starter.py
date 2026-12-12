import numpy as np


def lora_forward(x, W, A, B, alpha):
    # frozen path plus the scaled low-rank path
    raise NotImplementedError


def lora_param_counts(d_in, d_out, r):
    # (full, lora)
    raise NotImplementedError
