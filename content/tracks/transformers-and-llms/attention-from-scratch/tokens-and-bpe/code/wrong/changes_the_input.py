import numpy as np


def bpe_merge(tokens, pair, new_id):
    a, b = pair
    i = 0
    while i < len(tokens) - 1:
        if tokens[i] == a and tokens[i + 1] == b:
            tokens[i:i + 2] = [new_id]
        i += 1
    return tokens
