## Approach: nudge one table entry towards a bootstrapped target

Q-learning keeps a table of how good each action is in each state. After one step of experience, compute a target: the reward, plus the discounted value of the best action available in the next state. Then move the old entry a fraction `alpha` towards it.

```
target = r if done else r + gamma * Q[s_next].max()
Q[s, a] += alpha * (target - Q[s, a])
```

When the episode has ended there is no next state to value, so the target is just the reward.

## Check it on the example

`Q[0, 1]` starts at 0. The reward is 1, and the best next-state value is 4. The target is 1 + 0.9 * 4 = 4.6, so the entry becomes 0 + 0.5 * 4.6 = 2.3. Every other entry is unchanged.

## Why max

The `max` is what makes Q-learning off-policy: it learns the value of the best action, even if the agent actually explored. SARSA, the next problem over, uses the action actually taken instead.

## Details that are tested

Work on a copy so the caller's table is untouched. Raise `ValueError` if `Q` is not 2-D, if an index is not a valid integer (no negative indices), if `alpha` is outside (0, 1], or if `gamma` is outside [0, 1].

## Common mistakes

Taking the max over the current state's row. Forgetting the `done` case. Updating the table in place.
