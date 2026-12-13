Implement `rank_data(x)`. Return a float array with the rank of every value of `x`: the smallest value has rank `1`, the largest `N`. Equal values get the average of the positions they share. The result keeps the order of `x`.

    rank_data(np.array([10., 20., 20., 30.]))    # [1., 2.5, 2.5, 4.]
    rank_data(np.array([30., 10., 20.]))         # [3., 1., 2.]

## Constraints

- Raise `ValueError` if `x` is not a non-empty 1-D array of finite numbers.
- Do not change the input.
