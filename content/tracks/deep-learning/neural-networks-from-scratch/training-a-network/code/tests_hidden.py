import numpy as np
from nopelo_testing import case, check


def _setup(seed=0):
    rng = np.random.default_rng(seed)
    X = rng.normal(size=(8, 2))
    y = np.sin(X[:, 0]) + 0.5 * X[:, 1]
    params = (rng.normal(size=(2, 4)) * 0.5, np.zeros(4), rng.normal(size=4) * 0.5, 0.0)
    return X, y, params


def _loss(X, y, p):
    return float(np.mean((np.tanh(X @ p[0] + p[1]) @ p[2] + p[3] - y) ** 2))


@case()
def one_step_follows_the_numerical_gradient(solution):
    X, y, p = _setup()
    new, losses = solution.train_mlp(X, y, p, 0.05, 1)
    eps = 1e-6
    def num(i, idx):
        a = [np.array(q, dtype=float) for q in p]
        b = [np.array(q, dtype=float) for q in p]
        a[i][idx] += eps
        b[i][idx] -= eps
        return (_loss(X, y, a) - _loss(X, y, b)) / (2 * eps)
    check.value(new[0][1, 2], p[0][1, 2] - 0.05 * num(0, (1, 2)), atol=1e-6)
    check.value(new[1][0], p[1][0] - 0.05 * num(1, (0,)), atol=1e-6)
    check.value(new[2][3], p[2][3] - 0.05 * num(2, (3,)), atol=1e-6)
    check.value(float(new[3]), 0.0 - 0.05 * num(3, ()), atol=1e-6)


@case()
def the_loss_goes_down(solution):
    X, y, p = _setup()
    _, losses = solution.train_mlp(X, y, p, 0.05, 200)
    check.shape(losses, (201,))
    check.value(bool(losses[-1] < 0.5 * losses[0]), True)
    check.value(bool(np.all(np.diff(losses) <= 1e-12)), True)


@case()
def the_first_loss_is_the_starting_loss(solution):
    X, y, p = _setup(1)
    _, losses = solution.train_mlp(X, y, p, 0.05, 5)
    check.value(losses[0], _loss(X, y, p))


@case()
def the_last_loss_matches_the_returned_parameters(solution):
    X, y, p = _setup(2)
    new, losses = solution.train_mlp(X, y, p, 0.05, 25)
    check.value(losses[-1], _loss(X, y, new))


@case()
def a_second_run_continues_from_the_first(solution):
    X, y, p = _setup(3)
    once, _ = solution.train_mlp(X, y, p, 0.05, 10)
    twice, _ = solution.train_mlp(X, y, once, 0.05, 10)
    straight, _ = solution.train_mlp(X, y, p, 0.05, 20)
    check.value(twice[0], straight[0], atol=1e-9)
    check.value(twice[2], straight[2], atol=1e-9)


@case()
def a_network_can_learn_a_simple_target(solution):
    X = np.linspace(-1, 1, 12).reshape(-1, 1)
    y = 2.0 * X[:, 0]
    rng = np.random.default_rng(4)
    p = (rng.normal(size=(1, 3)) * 0.5, np.zeros(3), rng.normal(size=3) * 0.5, 0.0)
    _, losses = solution.train_mlp(X, y, p, 0.1, 800)
    check.value(bool(losses[-1] < 0.05 * losses[0]), True)


@case()
def the_arrays_you_pass_in_are_not_changed(solution):
    X, y, p = _setup()
    before = [np.array(q, dtype=float) for q in p]
    solution.train_mlp(X, y, p, 0.1, 5)
    for a, b in zip(p, before):
        check.value(np.asarray(a, dtype=float), b)


@case(check_type="shape")
def returned_shapes(solution):
    X, y, p = _setup()
    new, losses = solution.train_mlp(X, y, p, 0.1, 3)
    check.shape(new[0], (2, 4))
    check.shape(new[1], (4,))
    check.shape(new[2], (4,))
    check.shape(np.asarray(new[3]), ())
    check.shape(losses, (4,))


@case(check_type="edge")
def a_zero_learning_rate_raises(solution):
    X, y, p = _setup()
    check.raises(lambda: solution.train_mlp(X, y, p, 0.0, 3), ValueError)


@case(check_type="edge")
def negative_steps_raise(solution):
    X, y, p = _setup()
    check.raises(lambda: solution.train_mlp(X, y, p, 0.1, -1), ValueError)


@case(check_type="edge")
def mismatched_parameters_raise(solution):
    X, y, p = _setup()
    bad = (np.ones((3, 4)), p[1], p[2], p[3])
    check.raises(lambda: solution.train_mlp(X, y, bad, 0.1, 2), ValueError)
