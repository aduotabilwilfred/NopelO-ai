## Approach: positives that are real, over all positives

A positive test can come from a sick person or a healthy one. Bayes' rule is the share of all positives that are real:

```
true_pos = prior * sensitivity
all_pos = true_pos + (1 - prior) * false_positive
return true_pos / all_pos
```

## Check it on the example

If 1% are sick, 95% of the sick test positive, and 5% of the healthy do too, then per 10,000 people there are 95 true positives and 495 false ones. A positive result is real only 95 out of 590 times, about 16%. A test that sounds accurate still gives mostly false alarms when the condition is rare.

## Why the prior matters

The answer depends on how common the condition is, not only on how good the test is. Ignoring the prior is the base rate fallacy, and it is the most common mistake in reading test results.

## Edge cases

All three inputs must be between 0 and 1 inclusive. If nobody can ever test positive, the denominator is 0 and the question has no answer, so raise `ValueError`. Return a plain `float`.

## Common mistakes

Returning the sensitivity as the answer. Using `prior` where `1 - prior` belongs in the false-positive term. Forgetting the denominator.
