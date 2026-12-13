## Approach: embed, add positions, run the blocks, project back

A GPT is the pieces from earlier problems chained together. The model you write has four steps:

```
x = tok_emb[ids] + positional_encoding(T, d)
for block in params["blocks"]:
    x = transformer_block(x, block)
x = layer_norm(x, lnf_g, lnf_b)
return x @ tok_emb.T
```

1. Look up each token's embedding and add its position pattern, so the model knows both what and where.
2. Pass the result through each transformer block in order.
3. Apply one last layer norm.
4. Multiply by the transposed embedding table to score every vocabulary token at every position.

## Weight tying

The output layer reuses the embedding table. A token's input vector and the vector that scores it as output are the same, which saves parameters and often helps. The shapes work out: `(T, d) @ (d, V)` gives `(T, V)`.

## Output meaning

Row `t` of the result is the model's scores for the token that follows position `t`. Because the blocks use causal attention, row `t` depends only on tokens up to `t`.

## Details that are tested

Raise `ValueError` if `ids` is not a non-empty 1-D integer array, or contains an id outside `[0, V)`. The starter file provides the block, positional encoding and helpers.

## Common mistakes

Forgetting the final layer norm. Using a separate output matrix. Adding positions before looking up the embeddings, instead of after.
