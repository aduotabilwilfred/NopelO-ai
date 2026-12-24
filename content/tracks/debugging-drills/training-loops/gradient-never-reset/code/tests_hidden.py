import numpy as np
from nopelo_testing import case, check


def _ref(X, y, lr, steps):
    w = np.zeros(X.shape[1])
    for _ in range(steps):
        w = w - lr * (2 / len(y)) * X.T @ (X @ w - y)
    return w


@case()
def one_step_is_a_full_gradient(solution):
    rng = np.random.default_rng(0); X = rng.normal(size=(20, 3)); y = rng.normal(size=20)
    check.value(solution.train_linear(X, y, 0.1, 1), _ref(X, y, 0.1, 1))


@case()
def later_steps_do_not_reuse_old_gradients(solution):
    rng = np.random.default_rng(1); X = rng.normal(size=(15, 2)); y = rng.normal(size=15)
    check.value(solution.train_linear(X, y, 0.05, 7), _ref(X, y, 0.05, 7))


@case()
def converges_to_the_true_weights(solution):
    rng = np.random.default_rng(2); X = rng.normal(size=(40, 3)); w = np.array([1.0, -2.0, 3.0])
    check.value(solution.train_linear(X, X @ w, 0.1, 400), w, atol=0.02)


@case()
def a_stable_learning_rate_stays_finite(solution):
    rng = np.random.default_rng(3); X = rng.normal(size=(30, 4)); y = rng.normal(size=30)
    check.finite(solution.train_linear(X, y, 0.1, 300))


@case(check_type="edge")
def zero_steps_returns_zeros(solution):
    check.value(solution.train_linear(np.ones((3, 2)), np.ones(3), 0.1, 0), [0.0, 0.0])


@case(check_type="shape")
def one_weight_per_feature(solution):
    check.shape(solution.train_linear(np.ones((5, 4)), np.ones(5), 0.01, 3), (4,))
