Implement two functions for a bandit with `k` arms.

`update_estimate(q, n, action, reward)`: `q` holds the estimated value of each arm and `n` how many times each arm has been pulled. Count the new pull (`n[action] += 1`), then move the estimate toward the reward: `q[action] += (reward - q[action]) / n[action]`. Return **new** `(q, n)` arrays.

`epsilon_greedy(q, epsilon, u, r)`: if `u < epsilon`, **explore**: return the arm `r`. Otherwise **exploit**: return the arm with the highest `q` (the lowest index on ties). Return a Python `int`.

    q, n = update_estimate(np.zeros(2), np.zeros(2), 1, 5.0)     # q [0., 5.], n [0., 1.]
    epsilon_greedy(np.array([0., 5.]), 0.1, 0.5, 0)             # 1

## Constraints

- Raise `ValueError` if `q` and `n` differ in shape, if `action` or `r` is not a valid arm index (negative indices are not valid), or if `epsilon` is outside `[0, 1]`.
- Do not change the arrays you were given.
