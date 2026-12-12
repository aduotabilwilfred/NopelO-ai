import numpy as np


def sample_next(logits, temperature=1.0, top_k=0, top_p=1.0, seed=0):
    # softmax, cut the tail, renormalise, draw
    raise NotImplementedError
