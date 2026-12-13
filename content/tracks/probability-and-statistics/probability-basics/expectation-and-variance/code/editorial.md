## Approach: weighted average, then weighted squared distance

The expectation is the average value you would see over many trials: each value times its probability, added up. The variance is the same weighting applied to the squared distance from that mean.

```
mean = v @ p
variance = ((v - mean) ** 2) @ p
```

## Check it on the example

A fair die has values 1 to 6, each with probability 1/6. The mean is 3.5. The squared distances from 3.5 are 6.25, 2.25, 0.25, 0.25, 2.25, 6.25, and weighting them by 1/6 gives about 2.9167.

## Validating

`values` and `probs` must be 1-D, the same length and non-empty. `probs` must be non-negative and add up to 1 within 1e-9. Otherwise raise `ValueError`, since the weights would not describe a real distribution.

## Why the mean comes first

The variance depends on the mean, so compute the mean once and reuse it. A related identity, variance equals the expectation of the square minus the square of the expectation, is tempting but can lose precision when the mean is large and the spread is small.

## Common mistakes

Dividing by the number of values, which is only right when the probabilities are all equal. Forgetting to square the distance. Using the plain average of the squared values.
