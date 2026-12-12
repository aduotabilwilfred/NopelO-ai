import numpy as np


def limit_at(f, a, h=1e-6):
    return float((f(a - h) + f(a + h)) / 2)
