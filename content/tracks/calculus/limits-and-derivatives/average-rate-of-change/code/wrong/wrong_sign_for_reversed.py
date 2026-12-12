import numpy as np


def average_rate(f, a, b):
    return (f(b) - f(a)) / abs(b - a)
