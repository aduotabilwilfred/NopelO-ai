Implement `q_learning_update(Q, s, a, r, s_next, alpha, gamma, done)` for a table `Q` of shape `(S, A)`.

- `target = r` if `done`, else `r + gamma * max(Q[s_next])`.
- `Q[s, a] += alpha * (target - Q[s, a])`.

Return the **new** table. Every other entry stays the same.

    Q = np.array([[0., 0.], [0., 4.]])
    q_learning_update(Q, 0, 1, 1.0, 1, 0.5, 0.9, False)    # [[0., 2.3], [0., 4.]]

## Constraints

- Raise `ValueError` if `Q` is not 2-D, if `s`, `s_next` or `a` is not a valid integer index (negative indices are not valid), if `alpha` is outside `(0, 1]`, or if `gamma` is outside `[0, 1]`.
- Do not change the table you were given.
