Implement `bag_of_words(text, vocab)`.

1. Lowercase the text and split it into tokens: every maximal run of characters from `a-z`, `0-9` and the apostrophe `'` (use `re.findall(r"[a-z0-9']+", ...)`).
2. Return an integer array with one entry per word of `vocab`: how many times that word appears among the tokens. Words not in `vocab` are ignored.

    bag_of_words("The cat sat on the mat.", ["the", "cat", "dog", "mat"])    # [2, 1, 0, 1]

## Constraints

- Raise `ValueError` if `text` is not a string, or if `vocab` contains duplicates.
- Return an array of integers with length `len(vocab)`.
