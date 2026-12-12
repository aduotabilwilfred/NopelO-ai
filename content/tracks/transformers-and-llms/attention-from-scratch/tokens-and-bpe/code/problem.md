Implement `bpe_merge(tokens, pair, new_id)`, one BPE merge step. Scan `tokens` from left to right and replace every adjacent occurrence of `pair` with `new_id`. Return the new list.

    bpe_merge([1, 2, 3, 1, 2], (1, 2), 9)   # [9, 3, 9]
    bpe_merge([1, 1, 1], (1, 1), 7)         # [7, 1]

Merges must not overlap: once two tokens are merged, move on to the token after them.

## Constraints

- `tokens` is a list of integers (possibly empty). `pair` holds exactly two integers. Return a new list and do not change `tokens`.
- Raise `ValueError` if `pair` does not have two items, or if `new_id` is already used as a token in `tokens`.
