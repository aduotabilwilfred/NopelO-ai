## Build it token by token, then average twice

```
A = group_advantages(rewards)[:, None]
surrogate = np.minimum(rho * A, np.clip(rho, 1 - eps, 1 + eps) * A)
kl = np.exp(log_x) - log_x - 1
```

The trailing axis on `A` gives every token of an answer the same advantage.

## Padding

Multiplying by the mask at the end is not enough: 0 × nan is nan. Replace the padded entries with a harmless value first, then mask.

## The KL estimate

x − log x − 1 is never negative and is 0 only when the two policies agree. Averaged over tokens sampled from π_θ, it estimates KL(π_θ ‖ π_ref).
