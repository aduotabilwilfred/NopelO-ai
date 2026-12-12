import numpy as np


def second_derivative(f, x, h=1e-3):
    return (f(x + h) - f(x) + f(x - h)) / h ** 2
