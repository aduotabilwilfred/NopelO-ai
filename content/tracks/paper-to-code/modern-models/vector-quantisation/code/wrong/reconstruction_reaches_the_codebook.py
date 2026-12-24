import numpy as np


def quantise(z_e, codebook):
    z_e, codebook = np.asarray(z_e, dtype=float), np.asarray(codebook, dtype=float)
    dist = ((z_e[:, None, :] - codebook[None, :, :]) ** 2).sum(axis=-1)
    ids = dist.argmin(axis=1)
    return codebook[ids], ids


def vq_gradients(z_e, codebook, d_zq, beta=0.25):
    z_e = np.asarray(z_e, dtype=float)
    z_q, ids = quantise(z_e, codebook)
    n = len(z_e)
    d_ze = np.asarray(d_zq, dtype=float) + beta * 2 * (z_e - z_q) / n
    d_codebook = np.zeros(np.shape(codebook))
    np.add.at(d_codebook, ids, 2 * (z_q - z_e) / n + np.asarray(d_zq))
    return d_ze, d_codebook
