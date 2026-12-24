import numpy as np
from nopelo_testing import case, check


def _ref(X, y, lr, steps):
    n, d = X.shape; w = np.zeros(d); b = 0.0
    for _ in range(steps):
        p = 1 / (1 + np.exp(-(X @ w + b)))
        w = w - lr * X.T @ (p - y) / n; b = b - lr * np.mean(p - y)
    return w, b


def _data():
    rng = np.random.default_rng(0)
    X = rng.normal(size=(200, 2)); y = (X[:, 0] + X[:, 1] > 1.0).astype(float)
    X = X + 0.0
    return X, y


@case()
def matches_the_reference_updates(solution):
    X, y = _data()
    w, b = solution.train_logistic(X, y, 0.3, 40)
    rw, rb = _ref(X, y, 0.3, 40)
    check.value(np.append(w, b), np.append(rw, rb))


@case()
def learns_a_boundary_away_from_the_origin(solution):
    X, y = _data()
    w, b = solution.train_logistic(X, y, 0.5, 800)
    pred = (X @ w + b > 0).astype(float)
    check.value(bool(np.mean(pred == y) > 0.93), True)


@case()
def bias_alone_fits_the_base_rate(solution):
    X = np.zeros((10, 1)); y = np.array([1.0] * 8 + [0.0] * 2)
    w, b = solution.train_logistic(X, y, 1.0, 300)
    check.value(1 / (1 + np.exp(-b)), 0.8, atol=0.02)


@case()
def loss_goes_down(solution):
    X, y = _data()
    def loss(w, b):
        p = np.clip(1 / (1 + np.exp(-(X @ w + b))), 1e-9, 1 - 1e-9)
        return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
    w0, b0 = solution.train_logistic(X, y, 0.3, 1)
    w1, b1 = solution.train_logistic(X, y, 0.3, 100)
    check.value(bool(loss(w1, b1) < loss(w0, b0)), True)


@case(check_type="shape")
def returns_weights_and_a_scalar_bias(solution):
    w, b = solution.train_logistic(np.ones((4, 3)), np.array([0.0, 1.0, 1.0, 0.0]), 0.1, 2)
    check.shape(w, (3,))
    check.value(np.ndim(b), 0)
