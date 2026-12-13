## Approach: restrict to the cases where B equals j

Conditioning means keeping only the cases where `B = j` and asking what share of them have `A = i`. In a table of counts, that is one cell divided by the total of its column:

```
total = T[:, j].sum()
return T[i, j] / total
```

## Check it on the example

With [[30, 10], [20, 40]], the first column has 30 + 20 = 50 cases. Of those, 30 have `A = 0`, so the probability is 0.6.

## Counts or probabilities

The division works whether the table holds counts or probabilities, because the column total cancels the scale. That is why the function accepts both.

## Edge cases

Column `j` totalling 0 means there are no cases where `B = j`, so the question has no answer: raise `ValueError`. Reject negative entries, a non-2-D table, and out-of-range indices. Negative indices are not allowed here, because Python would quietly count from the end and answer a different question.

## Not symmetric

`P(A = i | B = j)` is not `P(B = j | A = i)`. The first divides by a column total, the second by a row total. Bayes' theorem connects the two.

## Common mistakes

Dividing by the row total or the grand total. Allowing a negative index. Forgetting to check the column is not empty.
