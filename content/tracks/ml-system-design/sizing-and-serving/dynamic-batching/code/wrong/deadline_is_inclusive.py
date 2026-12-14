import numpy as np


def batch_wait_stats(arrivals, max_batch, max_wait):
    a = np.asarray(arrivals, dtype=float)
    if a.ndim != 1 or max_batch < 1 or max_wait <= 0 or np.any(np.diff(a) < 0):
        raise ValueError("need sorted 1-D arrivals, max_batch >= 1 and max_wait > 0")
    n = a.size
    sizes = []
    waits = np.zeros(n)
    i = 0
    while i < n:
        deadline = a[i] + max_wait
        j = i
        while j < n and j - i < max_batch and a[j] <= deadline:
            j += 1
        close = a[j - 1] if j - i == max_batch else deadline
        waits[i:j] = close - a[i:j]
        sizes.append(j - i)
        i = j
    return np.array(sizes, dtype=int), waits
