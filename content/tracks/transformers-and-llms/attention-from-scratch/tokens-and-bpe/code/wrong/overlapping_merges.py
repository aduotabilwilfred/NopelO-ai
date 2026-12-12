import numpy as np


def bpe_merge(tokens, pair, new_id):
    a, b = pair
    out = list(tokens)
    i = 0
    while i < len(out) - 1:
        if out[i] == a and out[i + 1] == b:
            out[i:i + 2] = [new_id]
        i += 1
    return out
