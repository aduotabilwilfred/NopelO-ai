import numpy as np
from nopelo_testing import case, check


def _reference(X, y, steps, lr):
    A = np.hstack([np.ones((len(X), 1)), X])
    theta = np.zeros(A.shape[1])
    for _ in range(steps):
        p = 1 / (1 + np.exp(-(A @ theta)))
        theta = theta - lr * A.T @ (p - y) / len(y)
    return theta


@case()
def matches_a_reference_loop(solution):
    rng = np.random.default_rng(0)
    X = rng.normal(size=(25, 3))
    y = (X[:, 0] - X[:, 1] + rng.normal(size=25) * 0.3 > 0).astype(float)
    check.value(solution.train_logistic(X, y, steps=60, lr=0.3), _reference(X, y, 60, 0.3))


@case()
def the_intercept_is_learned(solution):
    X = np.zeros((6, 1))
    y = np.array([1.0, 1.0, 1.0, 1.0, 0.0, 0.0])
    theta = solution.train_logistic(X, y, steps=2000, lr=1.0)
    check.value(1 / (1 + np.exp(-theta[0])), 4 / 6, atol=1e-3)


@case()
def the_loss_goes_down(solution):
    rng = np.random.default_rng(1)
    X = rng.normal(size=(40, 2))
    y = (X[:, 0] + X[:, 1] > 0).astype(float)
    def loss(t):
        p = 1 / (1 + np.exp(-(t[0] + X @ t[1:])))
        return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))
    check.value(bool(loss(solution.train_logistic(X, y, steps=100)) < loss(solution.train_logistic(X, y, steps=5)) < np.log(2)), True)


@case()
def huge_features_stay_finite(solution):
    X = np.array([[1000.0], [-1000.0], [2000.0], [-2000.0]])
    theta = solution.train_logistic(X, np.array([1.0, 0.0, 1.0, 0.0]), steps=50)
    check.finite(theta)


@case()
def zero_steps_returns_zeros(solution):
    check.value(solution.train_logistic(np.ones((3, 2)), np.array([0.0, 1.0, 0.0]), steps=0), [0, 0, 0])


@case()
def two_clusters_are_split(solution):
    rng = np.random.default_rng(2)
    X = np.vstack([rng.normal(-2, 0.5, size=(15, 2)), rng.normal(2, 0.5, size=(15, 2))])
    y = np.array([0.0] * 15 + [1.0] * 15)
    theta = solution.train_logistic(X, y, steps=300)
    pred = (theta[0] + X @ theta[1:] > 0).astype(float)
    check.value(float(np.mean(pred == y)), 1.0)


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[0.0], [1.0]])
    y = np.array([0.0, 1.0])
    solution.train_logistic(X, y, steps=5)
    check.value(X, [[0], [1]])
    check.value(y, [0, 1])


@case(check_type="shape")
def one_weight_per_feature_plus_the_intercept(solution):
    check.shape(solution.train_logistic(np.ones((4, 3)), np.array([0.0, 1.0, 0.0, 1.0]), steps=2), (4,))


@case(check_type="edge")
def labels_other_than_zero_and_one_raise(solution):
    check.raises(lambda: solution.train_logistic(np.ones((3, 1)), np.array([0.0, 1.0, 2.0])), ValueError)


@case(check_type="edge")
def mismatched_rows_raise(solution):
    check.raises(lambda: solution.train_logistic(np.ones((3, 1)), np.array([0.0, 1.0])), ValueError)


@case(check_type="edge")
def bad_settings_raise(solution):
    check.raises(lambda: solution.train_logistic(np.ones((2, 1)), np.array([0.0, 1.0]), lr=0.0), ValueError)
