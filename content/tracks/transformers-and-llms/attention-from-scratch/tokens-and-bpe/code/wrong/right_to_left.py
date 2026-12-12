import numpy as np


def bpe_merge(tokens, pair, new_id):
    a, b = pair
    out = []
    i = len(tokens) - 1
    while i >= 0:
        if i >= 1 and tokens[i - 1] == a and tokens[i] == b:
            out.append(new_id)
            i -= 2
        else:
            out.append(tokens[i])
            i -= 1
    return out[::-1]
