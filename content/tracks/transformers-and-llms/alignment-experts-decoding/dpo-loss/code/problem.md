Implement `dpo_loss(pi_chosen, pi_rejected, ref_chosen, ref_rejected, beta)`. Each of the first four arguments is a 1-D array with one entry per preference pair: the sequence log-probability of the chosen or rejected reply under the policy or the reference model.

- `margin = beta * ((pi_chosen - ref_chosen) - (pi_rejected - ref_rejected))`
- the loss is the mean over pairs of `-log(sigmoid(margin))`

Return a Python float.

    dpo_loss(np.array([2.]), np.array([0.]), np.array([0.]), np.array([0.]), 1.0)    # 0.1269

## Constraints

- The result must stay finite for very large margins in either direction (use `np.logaddexp`).
- Raise `ValueError` if the arrays are not 1-D, non-empty and of the same length, or if `beta <= 0`.
