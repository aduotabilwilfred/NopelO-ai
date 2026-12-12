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
def zero_steps_changes_nothing(solution):
    X, y, p = _setup()
    new, losses = solution.train_mlp(X, y, p, 0.1, 0)
    check.value(new[0], p[0])
    check.value(new[2], p[2])
    check.shape(losses, (1,))
    check.value(losses[0], _loss(X, y, p))
