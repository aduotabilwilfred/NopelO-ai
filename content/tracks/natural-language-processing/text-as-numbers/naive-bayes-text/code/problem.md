Implement `multinomial_nb_predict(X_train, y_train, X_test, alpha=1.0)`. `X_train` and `X_test` are word-count matrices (documents × vocabulary) and `y_train` holds one class label per training document.

For every class `c`:

- `prior = (documents of class c) / (all documents)`
- `p_word = (sum of the count rows of class c + alpha) / (their total + alpha * V)`

The score of a test document `x` is `log(prior) + sum_w x[w] * log(p_word[w])`. Return, for each test document, the class with the highest score (the smallest label on ties), as an array of labels.

    X = np.array([[3., 0.], [1., 4.]]);  y = np.array([0, 1])
    multinomial_nb_predict(X, y, np.array([[1., 0.], [0., 1.]]))    # [0, 1]

## Constraints

- Work with log probabilities. Smoothing must stop a word unseen in a class from ruling that class out.
- Raise `ValueError` if the shapes do not fit, the vocabularies differ, a count is negative, or `alpha < 0`. Do not change the inputs.
