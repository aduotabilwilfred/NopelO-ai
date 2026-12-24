## The bias is a table of distances

`distance[i, j] = i − j` is one small matrix, shared by all heads and scaled by each head's slope through broadcasting.

```
distance = pos[:, None] - pos[None, :]
scores = q @ k.transpose(0, 2, 1) / np.sqrt(d) - slopes[:, None, None] * distance
scores = np.where(distance < 0, -np.inf, scores)
```

For future keys `distance` is negative, so without the mask the penalty would turn into a reward.

## Slopes

"Starts at 2^(−8/n) and uses the same value as its ratio" means the k-th slope is 2^(−8k/n), counting k from 1.
