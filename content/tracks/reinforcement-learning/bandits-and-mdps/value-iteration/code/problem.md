Implement `value_iteration(P, R, gamma, iters)`.

- `P` has shape `(A, S, S)`: `P[a, s, s2]` is the probability of moving to `s2` after taking action `a` in state `s`.
- `R` has shape `(S, A)`: the expected reward for taking action `a` in state `s`.
- Start with `V = zeros(S)`. Repeat `iters` sweeps: `Q[s, a] = R[s, a] + gamma * sum_s2 P[a, s, s2] * V[s2]`, then `V = Q.max(axis=1)`.
- Finally, compute `Q` once more from the final `V`, and return `(V, policy)` where `policy = Q.argmax(axis=1)` (lowest action index on ties).

    P = np.ones((2, 1, 1));  R = np.array([[1., 2.]])
    value_iteration(P, R, 0.5, 3)    # V [3.5], policy [1]

With `iters = 0` the value is all zeros and the policy is the best immediate reward.

## Constraints

- Raise `ValueError` if the shapes do not fit, if `gamma` is outside `[0, 1)`, if `iters` is not a non-negative integer, or if some `P[a, s]` is not a probability distribution.
- Do not change the inputs.
