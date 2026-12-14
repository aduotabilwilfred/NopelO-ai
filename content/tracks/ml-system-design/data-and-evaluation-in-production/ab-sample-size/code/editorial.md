## Approach: the standard two-proportion formula

Each arm has a binomial variance `p(1 - p)`. The gap you can resolve shrinks as the square root of the sample, so the required `n` grows with the inverse of the squared lift.

```
p2 = p_base + lift
var = p_base*(1 - p_base) + p2*(1 - p2)
n = (z_alpha + z_power)**2 * var / lift**2
return ceil(n)
```

## Check it on the example

var = 0.09 + 0.1056 = 0.1956. (1.96 + 0.84)^2 = 7.84. n = 7.84 x 0.1956 / 0.0004 = 3833.76, so 3,834 per arm.

## Details that are tested

Round up, with a tiny tolerance so an exact integer does not gain a user. A negative lift is allowed. Rates outside (0, 1), or no lift, raise `ValueError`.

## Common mistakes

Dividing by `lift` instead of `lift ** 2`. Rounding to nearest. Using the baseline variance twice instead of both arms.
