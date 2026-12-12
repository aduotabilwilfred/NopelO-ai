import numpy as np


def edit_distance(a, b):
    if not isinstance(a, str) or not isinstance(b, str):
        raise ValueError("both arguments must be strings")
    prev = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            cost = 0 if a[i - 1].lower() == b[j - 1].lower() else 1
            cur[j] = min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
        prev = cur
    return prev[len(b)]
