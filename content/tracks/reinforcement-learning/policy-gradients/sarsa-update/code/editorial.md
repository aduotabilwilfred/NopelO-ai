## Approach: learn from the action you actually took next

SARSA is named after the five things it needs: state, action, reward, next state, next action. Its target uses the value of the action the agent actually chose next, so it learns the value of the policy it is following, exploration included:

```
target = r + (0.0 if done else gamma * Q[s_next, a_next])
Q[s, a] += alpha * (target - Q[s, a])
```

If the episode has ended, there is no next step, so the target is just the reward.

## Check it on the example

`Q[0, 0] = 0.5`. The reward is 0, and the next entry `Q[1, 0]` is 1.0, so the target is 0 + 1 * 1 = 1. The entry moves half-way: 0.5 + 0.5 * (1 - 0.5) = 0.75.

## How it differs from Q-learning

Q-learning uses the best next action. SARSA uses the chosen one. When the agent explores, SARSA's values reflect the risk of an occasional bad move, and so it tends to take safer routes.

## Details that are tested

Only entry `(s, a)` changes, and the input must stay untouched, so work on a copy. Raise `ValueError` if `Q` is not 2-D, if an index is not an integer inside the table (no negatives), or if `alpha` or `gamma` is outside [0, 1].

## Common mistakes

Using `Q[s_next].max()`. Forgetting `done`. Changing the caller's table.
