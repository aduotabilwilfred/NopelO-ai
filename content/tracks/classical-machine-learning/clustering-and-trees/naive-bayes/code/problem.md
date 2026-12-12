Implement `gaussian_nb_predict(X_train, y_train, X_test)` for numeric features. For each class `c`:

- `prior = (samples of class c) / (all samples)`.
- For each feature, the class mean `mu` and the **population variance** `var` (divide by `n`), plus `1e-9`.
- The class score for a test row `x` is `log(prior) + sum over features of -0.5 * (log(2 * pi * var) + (x - mu) ** 2 / var)`.

Return, for every test row, the class with the highest score. If scores tie, the smallest class label wins. The result is an integer array of class labels (which need not be `0 .. k - 1`).

    X = np.array([[0.], [0.2], [2.], [2.2]]);  y = np.array([0, 0, 1, 1])
    gaussian_nb_predict(X, y, np.array([[0.1], [1.9]]))    # [0, 1]

## Constraints

- Use log probabilities, not a product, so that hundreds of features do not underflow.
- A feature that never varies inside a class must not cause `nan` or `inf`.
- Raise `ValueError` if the shapes do not fit together. Do not change the inputs.
