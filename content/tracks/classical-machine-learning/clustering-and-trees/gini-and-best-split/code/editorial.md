## Approach: measure how mixed the labels are, then try every cut

Gini impurity is the chance that two items drawn at random from a group have different labels. It is 0 for a pure group and larger when labels are mixed:

```
p = np.bincount(y) / y.size
return 1.0 - np.sum(p ** 2)
```

For a split, try a threshold halfway between each pair of neighbouring distinct `x` values. Send `x <= t` left and the rest right, and score the split by the average impurity of the two sides, weighted by their sizes.

```
score = (len(left) * gini(left) + len(right) * gini(right)) / len(y)
```

## Check it on the example

x = [1, 2, 3, 4] with labels [0, 0, 1, 1]. The threshold 2.5 puts both 0s on the left and both 1s on the right. Each side is pure, so the score is 0.0, the best possible.

## Why midpoints and distinct values

Only the order of the values matters, so any cut between two neighbours is equivalent, and the midpoint is the tidy choice. Using unique values avoids a threshold between two equal numbers, which would separate nothing.

## Ties and tolerance

If several thresholds score the same, return the lowest. Compare with `score < best_score - 1e-12` so rounding noise does not make a later, equal threshold win.

## Details that are tested

An empty group has impurity 0. Raise `ValueError` when the inputs are not matching 1-D arrays, the labels are not non-negative integers, or `x` has fewer than two distinct values.

## Where it is used

A decision tree is this search repeated: pick the best split, then split each side again.

## Common mistakes

Weighting the two sides equally instead of by size. Splitting at a data value, so one point lands on the wrong side. Letting float noise reorder tied thresholds.
