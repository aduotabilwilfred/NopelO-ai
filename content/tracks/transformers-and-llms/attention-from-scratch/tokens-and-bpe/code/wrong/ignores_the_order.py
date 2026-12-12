import numpy as np


def bpe_merge(tokens, pair, new_id):
    a, b = pair
    out = []
    i = 0
    while i < len(tokens):
        if i + 1 < len(tokens) and {tokens[i], tokens[i + 1]} == {a, b}:
            out.append(new_id)
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out
