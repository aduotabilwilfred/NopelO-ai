## Approach: wire the pieces together

A small lookup, `p = lambda name: params[f"h{i}.{name}"]`, keeps the block readable.

```
n1, c_ln1 = layer_norm_forward(x, p("ln1.g"), p("ln1.b"))
a, c_att = attention_forward(n1, p("qkv"), p("proj"), heads)
x = x + a
n2, c_ln2 = layer_norm_forward(x, p("ln2.g"), p("ln2.b"))
m, c_mlp = mlp_forward(n2, p("fc1"), p("fc1.b"), p("fc2"), p("fc2.b"))
return x + m, (c_ln1, c_att, c_ln2, c_mlp)
```

Write `x = x + a`, not `x += a`: the in-place version would overwrite an array that a cache may still hold.

## What to keep

One cache for each block in a list, the final norm's cache, the ids (for the embedding gradient) and the input to the head.
