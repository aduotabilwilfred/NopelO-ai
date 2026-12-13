## Approach: an incremental average, and mostly pick the best arm

A bandit has several arms with unknown average rewards. You keep an estimate `q` for each arm and a count `n` of its pulls.

After pulling an arm and seeing a reward, move that arm's estimate a small step towards it. Using `1 / n` as the step size gives the exact running average:

```
n[action] += 1
q[action] += (reward - q[action]) / n[action]
```

## Check it on the example

A fresh arm 1 pulled once with reward 5: the count becomes 1, and the estimate moves from 0 to 0 + (5 - 0) / 1 = 5.

## Choosing an arm

Epsilon-greedy trades off exploring and exploiting. With probability `epsilon` try a random arm, otherwise pick the one with the highest estimate:

```
if u < epsilon:
    return int(r)           # explore
return int(np.argmax(q))    # exploit, lowest index on ties
```

The random numbers `u` and `r` are passed in so the result is exactly testable. With `epsilon = 0.1`, `u = 0.5` is above the threshold, so the function exploits and returns arm 1, the one with 5.

## Details that are tested

Return new arrays from the update and leave the inputs alone. Raise `ValueError` for mismatched shapes, an action outside the arm range (no negative indices), or `epsilon` outside [0, 1]. Return a plain `int`.

## Common mistakes

Dividing by the old count instead of the new one. Writing into the caller's arrays. Using `u <= epsilon`.
