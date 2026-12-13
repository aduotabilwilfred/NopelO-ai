Implement `minkowski_distance(a, b, p)` for two 1-D vectors and an order `p >= 1`. `p` may be `np.inf`.

- `p` finite: `(sum(|a_i - b_i| ** p)) ** (1 / p)`.
- `p = np.inf`: `max(|a_i - b_i|)`.

Return a Python float.

    minkowski_distance([0, 0], [3, -4], 1)         # 7.0
    minkowski_distance([0, 0], [3, -4], np.inf)    # 4.0

## Constraints

- Raise `ValueError` if `a` and `b` are not non-empty 1-D arrays of the same length, or if `p < 1`.
