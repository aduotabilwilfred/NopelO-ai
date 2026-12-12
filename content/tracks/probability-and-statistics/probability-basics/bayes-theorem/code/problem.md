Implement `posterior(prior, sensitivity, false_positive)`, the probability of having the condition given a positive test.

    posterior(0.01, 0.95, 0.05)   # 0.161...

With the sick share `prior`, the formula is

    prior * sensitivity / (prior * sensitivity + (1 - prior) * false_positive)

## Constraints

- All three arguments are numbers from 0 to 1 inclusive. Raise `ValueError` if any is outside that range.
- Raise `ValueError` if the denominator is zero, because nobody can test positive.
- Return a plain `float`.
