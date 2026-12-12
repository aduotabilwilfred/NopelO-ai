Implement `tiny_gpt_logits(ids, params)`. The starter file already contains `positional_encoding`, `transformer_block` (the pre-norm block from earlier) and two small helpers. You only write the model.

`ids` is a 1-D integer array of `T` token ids. `params` is a dictionary with:

- `tok_emb`: the embedding table, shape `(V, d)`
- `blocks`: a list of block parameter dictionaries, in the format `transformer_block` takes
- `lnf_g`, `lnf_b`: the final LayerNorm scale and shift, each of shape `(d,)`

The steps are:

1. `x = tok_emb[ids] + positional_encoding(T, d)`.
2. Run `x` through every block in `params["blocks"]`, in the order given.
3. Apply the final LayerNorm (`eps = 1e-5`) with `lnf_g` and `lnf_b`.
4. Return `x @ tok_emb.T`: the scores for the next token at every position, shape `(T, V)`. The output layer **reuses the embedding table**.

## Constraints

- Raise `ValueError` if `ids` is not a non-empty 1-D integer array, or contains an id outside `[0, V)`.
- With no blocks, the model is still valid: skip step 2.
- Do not change `ids` or anything in `params`.
