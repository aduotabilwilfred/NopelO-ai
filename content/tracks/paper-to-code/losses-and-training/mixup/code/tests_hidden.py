import numpy as np
from nopelo_testing import case, check


@case()
def follows_the_draw_order(solution):
    X = np.random.default_rng(9).normal(size=(8, 3)); y = np.arange(8)
    r = np.random.default_rng(1); lam = r.beta(0.4, 0.4); perm = r.permutation(8)
    m, a, b, got = solution.mixup_batch(X, y, 0.4, np.random.default_rng(1))
    check.value(got, lam)
    check.value(m, lam * X + (1 - lam) * X[perm])
    check.value(a, y)
    check.value(b, y[perm])


@case(check_type="shape")
def images_keep_their_shape(solution):
    X = np.random.default_rng(0).normal(size=(4, 5, 6, 3)); keep = X.copy()
    check.shape(solution.mixup_batch(X, np.zeros(4, dtype=int), 1.0, np.random.default_rng(2))[0], (4, 5, 6, 3))
    check.value(X, keep)


@case()
def loss_equals_cross_entropy_on_blended_labels(solution):
    r = np.random.default_rng(3); z, a, b = r.normal(size=(6, 4)), r.integers(0, 4, 6), r.integers(0, 4, 6)
    soft = 0.7 * np.eye(4)[a] + 0.3 * np.eye(4)[b]
    logp = z - np.log(np.exp(z).sum(1, keepdims=True))
    check.value(solution.mixup_loss(z, a, b, 0.7), -(soft * logp).sum(1).mean())


@case(check_type="edge")
def alpha_zero_changes_nothing(solution):
    X = np.arange(6.0).reshape(3, 2)
    m, a, b, lam = solution.mixup_batch(X, np.array([0, 1, 2]), 0, np.random.default_rng(0))
    check.value(lam, 1.0)
    check.value(m, X)


@case(check_type="stability")
def large_logits(solution):
    check.value(solution.mixup_loss([[3000.0, 0.0]], [0], [1], 0.75), 750.0)
