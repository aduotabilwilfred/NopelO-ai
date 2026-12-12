import numpy as np


def bpe_merge(tokens, pair, new_id):
    a, b = pair
    out = []
    i = 0
    while i < len(tokens) - 1:
        if tokens[i] == a and tokens[i + 1] == b:
            out.append(new_id)
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out
