Implement `gae_advantages(rewards, values, last_value, gamma, lam)`.

- `rewards[t]` and `values[t]` (the estimate `V(s_t)`) for `t = 0 .. T-1`; `last_value` is `V(s_T)`, the value of the state after the final step.
- `delta[t] = rewards[t] + gamma * V(s_{t+1}) - values[t]`, where `V(s_{t+1})` is `values[t+1]`, or `last_value` for the last step.
- `A[t] = delta[t] + gamma * lam * A[t+1]`, with `A[T] = 0`.

Return the array `A` of length `T`.

    gae_advantages(np.array([1., 1.]), np.array([.5, .5]), 0.0, 1.0, 0.5)    # [1.25, 0.5]

## Constraints

- Raise `ValueError` if `rewards` and `values` are not 1-D arrays of the same non-zero length, or if `gamma` or `lam` is outside `[0, 1]`.
