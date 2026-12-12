import numpy as np
from nopelo_testing import case, check


@case()
def the_gradient_matches_finite_differences(solution):
    rng = np.random.default_rng(0)
    X, y, w = rng.normal(size=(6, 3)), rng.normal(size=6), rng.normal(size=3)
    _, grad = solution.ridge_loss_and_grad(w, X, y, 0.7)
    num = np.zeros(3)
    for i in range(3):
        e = np.zeros(3)
        e[i] = 1e-6
        num[i] = (solution.ridge_loss_and_grad(w + e, X, y, 0.7)[0] - solution.ridge_loss_and_grad(w - e, X, y, 0.7)[0]) / 2e-6
    check.value(grad, num, rtol=1e-5, atol=1e-6)


@case()
def a_bigger_lambda_costs_more(solution):
    a, _ = solution.ridge_loss_and_grad(np.array([3.0]), np.array([[1.0]]), np.array([3.0]), 0.1)
    b, _ = solution.ridge_loss_and_grad(np.array([3.0]), np.array([[1.0]]), np.array([3.0]), 1.0)
    check.value(b - a, 0.9 * 9.0)


@case()
def the_penalty_pulls_toward_zero(solution):
    _, grad = solution.ridge_loss_and_grad(np.array([2.0]), np.array([[1.0]]), np.array([2.0]), 0.5)
    check.value(grad, [2.0])


@case()
def the_mean_does_not_grow_with_n(solution):
    X1, y1 = np.ones((1, 1)), np.array([2.0])
    X4, y4 = np.ones((4, 1)), np.full(4, 2.0)
    check.value(solution.ridge_loss_and_grad(np.array([0.0]), X4, y4, 0.0)[0], solution.ridge_loss_and_grad(np.array([0.0]), X1, y1, 0.0)[0])


@case()
def inputs_are_not_changed(solution):
    w, X, y = np.array([1.0, 2.0]), np.eye(2), np.array([1.0, 1.0])
    solution.ridge_loss_and_grad(w, X, y, 0.5)
    check.value(w, [1.0, 2.0])
    check.value(X, np.eye(2))


@case(check_type="shape")
def the_gradient_has_one_entry_per_weight(solution):
    _, grad = solution.ridge_loss_and_grad(np.zeros(3), np.ones((5, 3)), np.ones(5), 0.1)
    check.shape(grad, (3,))


@case(check_type="edge")
def negative_lambda_raises(solution):
    check.raises(lambda: solution.ridge_loss_and_grad(np.zeros(2), np.eye(2), np.ones(2), -0.1), ValueError)


@case(check_type="edge")
def mismatched_shapes_raise(solution):
    check.raises(lambda: solution.ridge_loss_and_grad(np.zeros(3), np.eye(2), np.ones(2), 0.1), ValueError)
