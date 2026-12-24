import numpy as np
from nopelo_testing import case, check


@case()
def every_batch_keeps_its_pairs(solution):
    rng = np.random.default_rng(0); X = rng.normal(size=(23, 3)); y = X[:, 0] + 10 * X[:, 1]
    for xb, yb in solution.make_batches(X, y, 5, 3):
        check.value(yb, xb[:, 0] + 10 * xb[:, 1])


@case()
def every_sample_appears_exactly_once(solution):
    X = np.arange(17.0).reshape(17, 1)
    out = np.concatenate([xb[:, 0] for xb, _ in solution.make_batches(X, X[:, 0], 4, 1)])
    check.value(sorted(out.tolist()), list(range(17)))


@case()
def the_last_batch_may_be_partial(solution):
    batches = solution.make_batches(np.zeros((10, 2)), np.zeros(10), 4, 0)
    check.value([len(b[0]) for b in batches], [4, 4, 2])


@case()
def the_order_is_actually_shuffled(solution):
    X = np.arange(40.0).reshape(40, 1)
    out = np.concatenate([xb[:, 0] for xb, _ in solution.make_batches(X, X[:, 0], 8, 0)])
    check.value(bool(not np.array_equal(out, np.arange(40.0))), True)


@case()
def the_same_seed_gives_the_same_order(solution):
    X = np.arange(30.0).reshape(30, 1)
    a = solution.make_batches(X, X[:, 0], 7, 5); b = solution.make_batches(X, X[:, 0], 7, 5)
    check.value(np.concatenate([x for x, _ in a]), np.concatenate([x for x, _ in b]))


@case()
def different_seeds_give_different_orders(solution):
    X = np.arange(30.0).reshape(30, 1)
    a = np.concatenate([x for x, _ in solution.make_batches(X, X[:, 0], 7, 1)])
    b = np.concatenate([x for x, _ in solution.make_batches(X, X[:, 0], 7, 2)])
    check.value(bool(not np.array_equal(a, b)), True)
