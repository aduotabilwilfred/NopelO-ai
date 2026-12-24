## Approach: reshape into heads, then one matrix product

Splitting (B, T, d) into (B, heads, T, head_dim) lets a single `@` compute every head at once.

```
split = lambda m: m.reshape(B, T, heads, hd).transpose(0, 2, 1, 3)
scores = q @ k.transpose(0, 1, 3, 2) / np.sqrt(hd)
future = np.triu(np.ones((T, T), dtype=bool), k=1)
att = softmax(np.where(future, -1e9, scores))
```

`k=1` keeps the diagonal, because a token may look at itself.

## Joining the heads

Undo the transpose before the reshape. Reshaping (B, heads, T, hd) directly gives the right shape with the numbers in the wrong places.

## The cache

The backward pass needs x, both weight matrices, q, k, v, the attention weights and the joined output before `proj`.
