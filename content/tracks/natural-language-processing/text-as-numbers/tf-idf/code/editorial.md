## Approach: reward words that are frequent here but rare elsewhere

Raw counts over-value common words like "the". TF-IDF multiplies two things. Term frequency (`tf`) is how large a share of this document a word makes up. Inverse document frequency (`idf`) is how unusual the word is across all documents.

```
tf = counts / counts.sum(axis=1, keepdims=True)      # per row
df = (counts > 0).sum(axis=0)                        # documents containing each word
idf = np.log((1 + N) / (1 + df)) + 1
return tf * idf
```

The `1 +` terms smooth the formula so a word in every document still gets a positive weight, and never divides by zero.

## Check it on the example

Two documents: [2, 0] and [1, 1]. Word 0 appears in both (`df = 2`), so `idf = ln(3/3) + 1 = 1`. Word 1 appears in one (`df = 1`), so `idf = ln(3/2) + 1 = 1.405`. The `tf` rows are [1, 0] and [0.5, 0.5]. Multiplying gives [[1, 0], [0.5, 0.7027]].

## Empty documents

A row that sums to 0 would divide by zero. Using `np.divide` with `where=sums > 0` leaves it all zeros.

## Details that are tested

Raise `ValueError` if `counts` is not 2-D with at least one row, or has a negative entry. Return a new array.

## Common mistakes

Using `log10` rather than the natural log. Computing `df` from the counts rather than from whether they are positive. Normalising columns instead of rows for `tf`.
