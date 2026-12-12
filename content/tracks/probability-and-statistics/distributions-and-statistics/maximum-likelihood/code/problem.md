Implement `gaussian_mle(data)`, the maximum likelihood fit of a normal distribution to a sample. Return `(mu, sigma)`.

    gaussian_mle([2, 4, 4, 4, 5, 5, 7, 9])   # (5.0, 2.0)

The best mean is the sample mean. The best standard deviation is the square root of the average squared distance from that mean, dividing by `n`.

## Constraints

- `data` is a non-empty 1-D list or array. Raise `ValueError` otherwise.
- One value gives `sigma = 0.0`. Return a tuple of two plain floats.
