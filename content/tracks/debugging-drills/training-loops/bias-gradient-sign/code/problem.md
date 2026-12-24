`train_logistic(X, y, lr, steps)` trains a binary logistic regression by full-batch gradient descent and returns `(w, b)`, starting from zeros. `y` holds 0/1 labels.

Fix the bug so that the weights and the bias both descend the mean cross-entropy loss. The gradients are

    gw = X.T @ (p - y) / n
    gb = mean(p - y)

where `p = sigmoid(X @ w + b)`.
