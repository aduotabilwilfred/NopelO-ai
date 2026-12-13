## Approach: score each class by prior times likelihood, in logs

Naive Bayes picks the class that makes the data most probable. It assumes features are independent given the class, so the likelihood is a product over features. With Gaussian features, each factor is a normal density fitted to that class.

```
score = log(prior) + sum over features of -0.5 * (log(2 * pi * var) + (x - mu) ** 2 / var)
```

The prior is the class's share of the training samples. `mu` and `var` are the class's mean and population variance for each feature.

## Why logs

Multiplying hundreds of small probabilities underflows to zero. Adding their logarithms stays well-behaved and picks the same winner, since the log is increasing.

## Check it on the example

Class 0 has values near 0.1 and class 1 near 2.1. A test point at 0.1 is far closer to the first class's mean, so it scores higher there, and 1.9 scores higher for the second class. The answer is [0, 1].

## The constant feature

A feature that never varies in a class has variance 0, so dividing by it gives `inf` or `nan`. Adding `1e-9` to the variance keeps the score finite while still making a different value very unlikely.

## Details that are tested

Classes need not be `0 .. k - 1`, so take them from `np.unique` and return the label from that array. Ties go to the smallest label, which `argmax` over the sorted classes does. Raise `ValueError` for mismatched shapes.

## Common mistakes

Multiplying probabilities instead of adding logs. Using the sample variance. Forgetting the log-prior term.
