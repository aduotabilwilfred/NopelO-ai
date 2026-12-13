## Approach: nudge a state's value towards what you just saw

TD(0) learns a state's value from a single step instead of waiting for the whole episode. The target is the reward received plus the discounted value estimate of the next state. The current value is moved a fraction `alpha` of the way there:

```
target = r + (0.0 if done else gamma * V[s_next])
V[s] += alpha * (target - V[s])
```

The difference `target - V[s]` is the TD error: how surprised the estimate was.

## Check it on the example

`V = [1, 2]`, from state 0 to state 1 with reward 1, `alpha = 0.5` and `gamma = 0.9`. The target is 1 + 0.9 * 2 = 2.8. The state-0 value moves from 1 to 1 + 0.5 * (2.8 - 1) = 1.9. State 1 is unchanged.

## The terminal case

When the episode ends, no future value exists, so the target is just `r`. Leaving out the `done` check would add a value for a state that is not really there.

## Details that are tested

Only `V[s]` changes. Copy the input, so the caller's array is not modified. Raise `ValueError` if `s` or `s_next` is not a valid index (negative indices are not valid), or if `alpha` or `gamma` is outside [0, 1].

## Common mistakes

Updating `V[s_next]` by mistake. Skipping the terminal case. Using the old target after the value has changed, which cannot happen here because you only update once.
