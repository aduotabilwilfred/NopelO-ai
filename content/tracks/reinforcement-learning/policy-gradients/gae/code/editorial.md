## Approach: blend one-step and long-run advantage estimates

An advantage says how much better an action was than the value function expected. A one-step estimate is low in variance but biased by the value function's errors. Summing real rewards has no such bias but is noisy. Generalised advantage estimation mixes them with `lam`.

First compute the one-step error at each step, using the next state's value, or `last_value` for the final step:

```
next_values = np.append(values[1:], last_value)
deltas = rewards + gamma * next_values - values
```

Then accumulate backwards, discounting by `gamma * lam`:

```
running = 0.0
for t in reversed(range(T)):
    running = deltas[t] + gamma * lam * running
    advantages[t] = running
```

## Check it on the example

Rewards [1, 1], values [0.5, 0.5], `last_value = 0`, `gamma = 1` and `lam = 0.5`. The errors are 1 + 0.5 - 0.5 = 1 and 1 + 0 - 0.5 = 0.5. Working back: `A[1] = 0.5`, and `A[0] = 1 + 0.5 * 0.5 = 1.25`.

## What lam does

At `lam = 0` you get just the one-step error. At `lam = 1` you get the full return minus the value. Values around 0.95 are common.

## Details that are tested

`rewards` and `values` must be 1-D, equal in length and not empty. `gamma` and `lam` must be in [0, 1]. Raise `ValueError` otherwise.

## Common mistakes

Accumulating forwards. Using `gamma` alone instead of `gamma * lam` in the recursion. Forgetting that the last step uses `last_value`.
