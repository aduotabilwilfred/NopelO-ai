Implement `ucb_action(q, n, t, c)`. `q` holds the estimated value of each arm, `n` how many times each arm was pulled, and `t` the total number of pulls so far.

- If any arm has `n == 0`, return the **lowest-index** such arm.
- Otherwise score each arm as `q + c * sqrt(log(t) / n)` (natural log) and return the arm with the highest score (the lowest index on ties).

Return a Python `int`.

    ucb_action(np.array([1., 1.]), np.array([4., 1.]), 5, 1.0)    # 1

## Constraints

- Raise `ValueError` if `q` and `n` differ in shape or are empty, if `t < 1`, if `c < 0`, or if any count is negative.
- Do not change the inputs.
