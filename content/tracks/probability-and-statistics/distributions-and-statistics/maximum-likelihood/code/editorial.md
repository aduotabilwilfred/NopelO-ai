## Approach: the best normal curve is the sample's own mean and spread

Maximum likelihood picks the parameters that make the observed data most probable. For a normal distribution, calculus gives a clean answer: the best mean is the sample mean, and the best variance is the average squared distance from that mean.

```
mu = x.mean()
sigma = np.sqrt(((x - mu) ** 2).mean())
```

## Check it on the example

For [2, 4, 4, 4, 5, 5, 7, 9] the mean is 5. The squared distances are 9, 1, 1, 1, 0, 0, 4, 16, which add up to 32, so the variance is 32 / 8 = 4 and sigma is 2.

## Divide by n, not n - 1

The maximum likelihood estimate divides by `n`. The familiar sample variance divides by `n - 1` to correct a bias, but that is a different estimator and gives a different number. NumPy's default `std` divides by `n`, which matches.

## Edge cases

A single value gives sigma 0, since there is no spread. Raise `ValueError` for empty or non-1-D data. Return a tuple of two plain Python floats.

## Where this goes next

Training a model by minimising cross-entropy loss is maximum likelihood in disguise. Fitting a mean and a spread here is the simplest case of the same idea.

## Common mistakes

Dividing by `n - 1`. Returning the variance instead of its square root. Returning NumPy scalars instead of floats.
