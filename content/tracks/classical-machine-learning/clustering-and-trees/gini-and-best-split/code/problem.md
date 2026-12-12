Implement two functions.

`gini(y)` returns the Gini impurity of a list of integer labels: `1 - sum(p_k ** 2)` where `p_k` is the share of label `k`. An empty list has impurity `0.0`.

`best_split(x, y)` tries every threshold halfway between neighbouring **distinct** values of `x`. A threshold `t` sends samples with `x <= t` to the left and the rest to the right. Its score is the weighted Gini `(n_left * gini(left) + n_right * gini(right)) / n`. Return `(threshold, score)` for the lowest score. If several thresholds tie, return the **lowest** one.

    best_split(np.array([1., 2., 3., 4.]), np.array([0, 0, 1, 1]))    # (2.5, 0.0)

## Constraints

- `x` and `y` are 1-D arrays of the same length, `y` holds non-negative integers. Raise `ValueError` otherwise, and when `x` has fewer than two distinct values.
- Return plain floats. Do not change the inputs.
