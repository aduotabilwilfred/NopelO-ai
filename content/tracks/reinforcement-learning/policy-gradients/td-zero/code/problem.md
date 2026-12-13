Implement `td_zero_update(V, s, r, s_next, alpha, gamma, done)`. `V` is a 1-D array of state values.

- `target = r + gamma * V[s_next]`, or just `r` if `done` is true.
- `V[s] += alpha * (target - V[s])`.

Return the new value array. Only entry `s` changes.

    td_zero_update(np.array([1., 2.]), 0, 1.0, 1, 0.5, 0.9, False)    # [1.9, 2.0]

## Constraints

- Raise `ValueError` if `s` or `s_next` is not a valid index (negative indices are not valid), or if `alpha` or `gamma` is outside `[0, 1]`.
- Do not change the input array.
