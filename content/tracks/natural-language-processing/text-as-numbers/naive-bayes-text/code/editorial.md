## Approach: score each class by how well it explains the words

Multinomial naive Bayes treats a document as a bag of word counts. For each class, work out how likely each word is within that class, then score a test document by adding up the log-probabilities of its words, plus the class prior:

```
p_word = (class_counts + alpha) / (class_counts.sum() + alpha * V)
score  = log(prior) + sum(x[w] * log(p_word[w]))
```

## Smoothing

Without `alpha`, a word never seen in a class has probability 0, and its log is minus infinity, which rules the class out for any document containing it. Adding `alpha` to every count gives unseen words a small chance instead.

## Check it on the example

Class 0 has counts [3, 0], so with `alpha = 1` the word probabilities are [4, 1] / 5 = [0.8, 0.2]. Class 1 has [1, 4], giving [2, 5] / 7. The test document [1, 0] has one occurrence of word 0. Class 0 scores `log 0.5 + log 0.8`, class 1 scores `log 0.5 + log(2/7)`, so class 0 wins. The document [0, 1] favours class 1, since 5/7 beats 0.2. The answer is [0, 1].

## Use logs

Multiplying many small probabilities underflows. Adding their logs does not, and the best class is unchanged.

## Details that are tested

Classes come from `np.unique`, and ties go to the smallest label. When `alpha = 0`, take care with `0 * log(0)`: only include words that are present in the test document (`X_test > 0`). Raise `ValueError` for mismatched shapes or vocabularies, negative counts or negative `alpha`.

## Common mistakes

Multiplying probabilities. Forgetting `alpha * V` in the denominator. Counting a word once instead of by its count.
