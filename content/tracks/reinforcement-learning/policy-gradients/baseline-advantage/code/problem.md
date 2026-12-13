Implement `baseline_gradient(theta, actions, returns, baseline)`: the REINFORCE gradient (see the previous concept) using the advantage `returns - baseline` instead of the returns.

`baseline` is either a single number used for every step or an array with one entry per step.

    baseline_gradient(np.zeros(2), np.array([0, 1]), np.array([3., 1.]), 2.0)    # [0.5, -0.5]

## Constraints

- Stable softmax, as before. The result has one entry per action.
- Raise `ValueError` for bad shapes or actions outside `[0, len(theta))`, and if `baseline` is neither a scalar nor an array with exactly one entry per step.
