## Climb, measure, come back, step

```
worst = {k: params[k] + scale * g[k] for k in params}
g_worst = grad_fn(worst)
return {k: params[k] - lr * g_worst[k] for k in params}
```

The last line uses `params`, not `worst`.

## The norm

`norm` sums the squares over every array before the square root. A separate norm for each array would move the model by more than ρ in total and change the balance between layers.

## The price

Each step needs two gradients, so it costs about twice as much as ordinary gradient descent.
