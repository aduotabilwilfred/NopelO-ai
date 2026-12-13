## Approach: pick the arm that could plausibly be best

Instead of exploring at random, UCB (upper confidence bound) adds a bonus to each arm's estimate that is big when the arm has been tried rarely. The arm with the highest total is chosen, so uncertain arms get tried.

```
untried = np.where(n == 0)[0]
if len(untried) > 0:
    return int(untried[0])
scores = q + c * np.sqrt(np.log(t) / n)
return int(np.argmax(scores))
```

An arm that has never been pulled has an unknown value, so it is always tried first, lowest index first.

## Check it on the example

Both arms have estimate 1. Arm 0 has been pulled 4 times, and arm 1 once, out of 5 pulls in total. With `c = 1` and `log(5)` about 1.61, arm 0's bonus is `sqrt(1.61 / 4)`, about 0.63, and arm 1's is `sqrt(1.61)`, about 1.27. Arm 1 wins.

## How the bonus behaves

It shrinks as an arm's count `n` grows, since you know more about it, and it grows slowly as the total `t` grows, so every arm is eventually revisited. The constant `c` controls how adventurous to be.

## Details that are tested

Raise `ValueError` for mismatched or empty arrays, `t < 1`, `c < 0` or negative counts. Return a plain `int`. Ties go to the lowest index, which `argmax` does.

## Common mistakes

Dividing by zero for an untried arm instead of handling it first. Using `log(n)` rather than `log(t)`. Forgetting the square root.
