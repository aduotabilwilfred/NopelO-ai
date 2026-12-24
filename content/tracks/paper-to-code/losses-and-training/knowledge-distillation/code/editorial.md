## From the equation to code

Everything is a cross-entropy between a distribution and a log-distribution, so one stable `log_softmax` does all the work.

```
soft = -(p * log_softmax(z / T)).sum(axis=-1).mean()
hard = -log_softmax(z)[np.arange(len(z)), labels].mean()
return alpha * T**2 * soft + (1 - alpha) * hard
```

## Why T squared

Dividing the logits by T scales the gradient by 1 / T. The softened distributions also move closer together, which brings a second factor of about 1 / T. Multiplying by T² undoes both, so α means the same thing at any temperature.
