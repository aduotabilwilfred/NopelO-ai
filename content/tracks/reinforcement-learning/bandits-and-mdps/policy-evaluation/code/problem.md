Implement `evaluate_policy(P, R, gamma)`. `P` has shape `(S, S)` with `P[s, s2]` the probability of going from `s` to `s2` under the policy, and `R` has shape `(S,)` with the expected reward in each state. Return the value vector `V` that satisfies `V = R + gamma * P @ V`, by solving the linear system `(I - gamma * P) V = R`.

    P = np.array([[0., 1.], [0., 1.]]);  R = np.array([0., 1.])
    evaluate_policy(P, R, 0.5)    # [1., 2.]

## Constraints

- Raise `ValueError` if `P` is not square, `R` does not have shape `(S,)`, `gamma` is outside `[0, 1)`, or a row of `P` has a negative entry or does not sum to `1`.
- Use a linear solver rather than building an inverse. Do not change the inputs.
