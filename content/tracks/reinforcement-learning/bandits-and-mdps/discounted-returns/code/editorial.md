## Approach: sweep backwards, carrying a running total

The return at step `t` is the reward now plus the discounted return from the next step: `G[t] = rewards[t] + gamma * G[t + 1]`, with nothing after the last step. Because each value depends on the one after it, start at the end and work back:

```
running = 0.0
for t in range(len(rewards) - 1, -1, -1):
    running = rewards[t] + gamma * running
    out[t] = running
```

## Check it on the example

Rewards [1, 0, 4] with `gamma = 0.5`. The last return is 4. The middle is 0 + 0.5 * 4 = 2. The first is 1 + 0.5 * 2 = 2. The answer is [2, 2, 4].

## What gamma does

At `gamma = 0` only the immediate reward counts. At `gamma = 1` every future reward counts fully. Values between make near rewards matter more than distant ones, which also keeps the sum finite in long tasks.

## Details that are tested

An empty list gives an empty array, since the loop simply does not run. `rewards` must be 1-D and `gamma` must be in [0, 1]. Do not change the input; write to a new array.

## Common mistakes

Looping forwards, which cannot work without recomputing the tail each time. Applying the discount to the current reward as well. Returning a list instead of an array.
