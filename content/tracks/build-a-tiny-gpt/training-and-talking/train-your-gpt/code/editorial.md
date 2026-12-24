## AdamW in a loop over names

```
state["t"] = state.get("t", 0) + 1
m, v = state.setdefault("m", {}), state.setdefault("v", {})
for name, g in grads.items():
    m[name] = beta1 * m.get(name, 0.0) + (1 - beta1) * g
    v[name] = beta2 * v.get(name, 0.0) + (1 - beta2) * g ** 2
```

Raise `t` once for each call, outside the loop. Inside it, the correction would shrink from one array to the next.

## Decoupled decay

Adding `λ p` to the gradient would also run it through the √v̂ scaling, so weights with large gradients would decay less. AdamW keeps the two apart.

## Reading the losses

The first is about ln(vocab): a uniform guess. The next target is the entropy of the letter frequencies, which a model reaches with no context at all. Going well below that proves that attention is using what came before.
