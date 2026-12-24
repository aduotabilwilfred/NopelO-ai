## Three equations, three lines

```
u = np.sign(beta1 * m + (1 - beta1) * g)
m_new = beta2 * m + (1 - beta2) * g
return w - lr * (u + weight_decay * w), m_new
```

`u` is computed before the momentum changes.

## Using it in practice

Every update has size `lr` in every weight, which is larger than a typical Adam step. That is why the paper pairs Lion with a smaller learning rate and a larger weight decay than AdamW.
