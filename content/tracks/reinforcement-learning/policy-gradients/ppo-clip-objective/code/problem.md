Implement `ppo_clip_objective(logp_new, logp_old, advantages, clip_eps)`. The first three arguments are 1-D arrays with one entry per step.

- `ratio = exp(logp_new - logp_old)`
- per step: `min(ratio * adv, clip(ratio, 1 - clip_eps, 1 + clip_eps) * adv)`
- return the **mean** over the steps as a Python float.

    ppo_clip_objective(np.log([1.5]), np.zeros(1), np.array([2.0]), 0.2)    # 2.4

## Constraints

- Raise `ValueError` if the arrays are not 1-D, empty, or of different lengths, or if `clip_eps` is outside `[0, 1)`.
