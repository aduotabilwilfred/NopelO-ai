import numpy as np
from nopelo_testing import case, check


@case()
def matches_the_mean_gradient(solution):
    rng = np.random.default_rng(0); X = rng.normal(size=(10, 3)); y = rng.normal(size=10); w = rng.normal(size=3)
    check.value(solution.sgd_step(w, X, y, 0.1), w - 0.1 * 2 * X.T @ (X @ w - y) / 10)


@case()
def repeating_the_batch_does_not_change_the_step(solution):
    rng = np.random.default_rng(1); X = rng.normal(size=(6, 2)); y = rng.normal(size=6); w = rng.normal(size=2)
    one = solution.sgd_step(w, X, y, 0.2)
    four = solution.sgd_step(w, np.vstack([X] * 4), np.tile(y, 4), 0.2)
    check.value(four, one)


@case()
def a_big_batch_stays_stable(solution):
    rng = np.random.default_rng(2); X = rng.normal(size=(2000, 3)); w_true = np.array([1.0, 2.0, 3.0]); y = X @ w_true
    w = np.zeros(3)
    for _ in range(100):
        w = solution.sgd_step(w, X, y, 0.1)
    check.value(w, w_true, atol=1e-3)


@case()
def does_not_change_its_inputs(solution):
    w = np.array([1.0, 2.0]); X = np.ones((3, 2)); y = np.zeros(3)
    solution.sgd_step(w, X, y, 0.1)
    check.value(w, [1.0, 2.0])


@case(check_type="shape")
def keeps_the_weight_shape(solution):
    check.shape(solution.sgd_step(np.zeros(4), np.ones((5, 4)), np.ones(5), 0.1), (4,))
