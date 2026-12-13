## Approach: scan left to right, merging as you go

Byte-pair encoding builds a vocabulary by repeatedly merging the most common neighbouring pair of tokens into a new token. This problem is one merge step: replace every adjacent occurrence of `pair` with `new_id`.

```
i = 0
while i < len(tokens):
    if i + 1 < len(tokens) and tokens[i] == a and tokens[i + 1] == b:
        out.append(new_id)
        i += 2
    else:
        out.append(tokens[i])
        i += 1
```

After a merge, skip both tokens, so merges never overlap.

## Check it on the examples

In [1, 2, 3, 1, 2] the pair (1, 2) occurs twice, giving [9, 3, 9]. In [1, 1, 1] with the pair (1, 1), the first two merge, and the last 1 has no partner, so the result is [7, 1], not [7, 7].

## Left to right matters

A different scanning order would give [1, 7] for the second example. The rule is leftmost first, matching how BPE is trained.

## Details that are tested

Return a new list and leave `tokens` unchanged. Raise `ValueError` if `pair` does not have exactly two items, or if `new_id` already appears in `tokens`, since it would be ambiguous. An empty list returns an empty list.

## Common mistakes

Modifying the list while looping over it. Letting merges overlap. Forgetting the bounds check on `i + 1`.
