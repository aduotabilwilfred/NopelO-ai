## Approach: one flat dictionary

Build the names with an f-string for each layer. Create a fresh array for every entry, so that no two layers share memory.

```
residual = 1.0 / np.sqrt(2 * L)
p[f"h{i}.proj"] = normal(d, d) * residual
p[f"h{i}.fc2"] = normal(4 * d, d) * residual
```

## Why scale the residual writes

Each block adds two outputs to the same stream. Adding 2L independent terms multiplies the spread by √(2L), so dividing by it keeps a deep model as calm at the start as a shallow one.

## Embedding

Indexing a matrix with an integer array picks rows, so `params["tok"][idx]` already has shape (B, T, d). The position rows broadcast over the batch.
