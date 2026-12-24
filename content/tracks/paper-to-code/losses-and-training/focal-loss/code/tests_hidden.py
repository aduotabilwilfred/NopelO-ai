import numpy as np
from nopelo_testing import case, check


def _ref(x, y, a, g):
    p = 1 / (1 + np.exp(-x)); pt = np.where(y == 1, p, 1 - p); at = np.where(y == 1, a, 1 - a)
    return -(at * (1 - pt) ** g * np.log(pt)).sum() / max(1, (y == 1).sum())


@case()
def matches_the_equation(solution):
    r = np.random.default_rng(0); x, y = r.normal(0, 2, 30), (r.random(30) < 0.3).astype(int)
    for a, g in ((0.25, 2.0), (0.6, 1.0), (0.5, 5.0)):
        check.value(solution.focal_loss(x, y, a, g), _ref(x, y, a, g))


@case()
def ten_thousand_easy_negatives_barely_count(solution):
    x = np.concatenate([[-1.0], np.full(10000, -6.0)]); y = np.array([1] + [0] * 10000)
    alone = solution.focal_loss(x[:1], y[:1])
    check.value(solution.focal_loss(x, y), alone, rtol=0.01)


@case(check_type="edge")
def an_image_with_no_positives(solution):
    x = np.array([0.0, 1.0]); y = np.array([0, 0])
    check.value(solution.focal_loss(x, y), _ref(x, y, 0.25, 2.0))


@case(check_type="stability")
def a_confident_mistake_is_large_but_finite(solution):
    check.value(solution.focal_loss([-2000.0], [1]), 500.0)
    check.value(solution.focal_loss([2000.0, 2000.0], [1, 0]), 1500.0)
