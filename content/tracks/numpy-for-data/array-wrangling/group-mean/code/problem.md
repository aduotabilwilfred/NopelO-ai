Implement `group_mean(values, groups, n_groups)`. `values` is a 1-D array of numbers and `groups` is a 1-D integer array of the same length: row `i` belongs to group `groups[i]`, a number from `0` to `n_groups - 1`.

Return a 1-D array of length `n_groups` with the mean of each group. A group that has no rows gets `0.0`.

    group_mean(np.array([1., 3., 5., 7.]), np.array([0, 0, 1, 1]), 3)    # [2., 6., 0.]

## Constraints

- No Python loop over the rows is needed (try `np.bincount`).
- Raise `ValueError` if the arrays are not 1-D of the same length, if `groups` are not integers in `[0, n_groups)`, or if `n_groups < 1`.
