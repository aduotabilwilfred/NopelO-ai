import numpy as np


def quantise(z_e, codebook):
    """Nearest codebook row for each vector. Returns (z_q, ids)."""
    # your code here


def vq_gradients(z_e, codebook, d_zq, beta=0.25):
    """Gradients (d_ze, d_codebook) with the straight-through estimator."""
    # your code here
