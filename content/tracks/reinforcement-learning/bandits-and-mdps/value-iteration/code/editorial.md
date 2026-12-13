## Approach: repeat the one-step lookahead until values settle

Value iteration finds the best long-run value of every state when you know the world's rules. Each sweep asks, for every state and action: the reward now, plus the discounted value of where you might end up. The state's value is the best of those.

```
Q = R + gamma * np.einsum("ast,t->sa", P, V)    # shape (S, A)
V = Q.max(axis=1)
```

The `einsum` computes, for each state and action, the sum over next states of the probability times that state's value.

## Check it on the example

One state, two actions that both stay in the state, and rewards 1 and 2 with `gamma = 0.5`. Starting from V = 0, after sweep one V = 2. After sweep two, the best action gives 2 + 0.5 * 2 = 3. After sweep three it gives 2 + 0.5 * 3 = 3.5. The best action is always the second, so the policy is [1].

## The final step

After the last sweep, compute `Q` once more from the final `V`, and take `argmax` over actions to get the policy. This way the policy matches the returned values. With `iters = 0` the values stay zero, and the policy is the action with the best immediate reward.

## Details that are tested

`P` is `(A, S, S)`, `R` is `(S, A)`. Raise `ValueError` for shape mismatches, `gamma` outside [0, 1), a non-integer or negative `iters`, or any `P[a, s]` that is not a probability distribution. Ties go to the lowest action index.

## Common mistakes

Mixing up the axis order of `P`. Taking the max over states instead of actions. Skipping the final recomputation, so the policy lags one sweep behind.
