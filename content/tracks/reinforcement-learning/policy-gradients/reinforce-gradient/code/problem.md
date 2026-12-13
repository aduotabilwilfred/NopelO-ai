Implement `reinforce_gradient(theta, actions, returns)` for a one-state softmax policy.

- `theta` is a 1-D array of logits, `pi = softmax(theta)`.
- `actions[t]` is the action taken at step `t` (an integer index) and `returns[t]` the return `G_t` that followed.
- The estimate is the mean over `t` of `returns[t] * (onehot(actions[t]) - pi)`.

Return a 1-D array with one entry per action.

    reinforce_gradient(np.zeros(2), np.array([0]), np.array([2.0]))    # [1., -1.]

## Constraints

- Compute the softmax in a numerically stable way (very large logits must not give `nan`).
- Raise `ValueError` if the inputs have the wrong shape, are empty, or if an action is not an integer in `[0, len(theta))` (negative indices are not valid).
