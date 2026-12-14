Implement `top_k(scores, k)`.

Return an integer array with the indices of the `k` highest scores, best first. When scores tie, the lower index comes first.

    top_k([0.2, 0.9, 0.4, 0.9, 0.1], 3)    # [1, 3, 2]

## Constraints

- `scores` is a 1-D array without NaN. `k >= 0`. Raise `ValueError` otherwise.
- If `k` is larger than the number of scores, return all indices.
