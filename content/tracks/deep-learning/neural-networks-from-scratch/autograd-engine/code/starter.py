import math


class Value:
    def __init__(self, data, _children=()):
        self.data = float(data)
        self.grad = 0.0
        # remember the children and a function for the local derivative

    # TODO: __add__, __mul__, __pow__, relu, tanh, exp, __neg__, __sub__, __truediv__, backward
