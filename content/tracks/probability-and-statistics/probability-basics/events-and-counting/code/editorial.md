## Approach: count the favourable outcomes, divide by all of them

When every outcome is equally likely, the probability of an event is the number of outcomes in it divided by the total number of outcomes.

```
items = list(outcomes)
favourable = sum(1 for o in items if is_event(o))
return favourable / len(items)
```

## Check it on the example

Two dice give 36 equally likely pairs. Six of them sum to 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). So the probability is 6 / 36, about 0.1667.

## Why list the outcomes first

`outcomes` can be a generator, which can only be read once. Turn it into a list so you can both count its length and loop over it. A repeated outcome counts every time it appears, which lets a list represent unequal weights by repetition.

## Edge cases

With no outcomes the ratio is undefined, so raise `ValueError`. Return a plain `float`.

## What it assumes

Everything here rests on the outcomes being equally likely. Two dice are, but "it rains or it does not" is not: two outcomes does not mean 50%. When outcomes have different weights, use a probability table instead.

## Common mistakes

Dividing by the number of favourable outcomes. Counting unordered pairs for dice, which makes (1,6) and (6,1) one outcome and breaks the equal likelihood.
