import numpy as np


def matrix_shape(A):
    rows = list(A)
    if len(rows) == 0:
        raise ValueError("A must have at least one row")
    widths = set()
    for row in rows:
        if np.ndim(row) != 1:
            raise ValueError("A must be 2-D")
        widths.add(len(row))
    if len(widths) != 1:
        raise ValueError("every row must have the same length")
    return (len(rows), widths.pop())
