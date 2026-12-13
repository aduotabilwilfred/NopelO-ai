## Approach: tokenise, then count the words you care about

A bag of words turns text into a fixed-length vector of counts, one slot per vocabulary word, ignoring word order. First split the text into tokens, then tally:

```
index = {word: i for i, word in enumerate(vocab)}
counts = np.zeros(len(vocab), dtype=int)
for token in re.findall(r"[a-z0-9']+", text.lower()):
    if token in index:
        counts[index[token]] += 1
```

Lowercasing first means "The" and "the" are the same word. The pattern keeps letters, digits and apostrophes, so "don't" stays one token and punctuation is dropped.

## Check it on the example

"The cat sat on the mat." gives the tokens the, cat, sat, on, the, mat. For the vocabulary [the, cat, dog, mat] the counts are [2, 1, 0, 1]. Words like "sat" are not in the vocabulary and are ignored.

## Why a dictionary

Looking a word up in a dictionary is instant, where searching the list for every token would be slow for a big vocabulary.

## Details that are tested

Raise `ValueError` if `text` is not a string, or if `vocab` has duplicates (two slots for the same word would be ambiguous). Return an integer array of length `len(vocab)`.

## Common mistakes

Forgetting to lowercase. Splitting on spaces only, so "mat." fails to match "mat". Counting words that are not in the vocabulary.
