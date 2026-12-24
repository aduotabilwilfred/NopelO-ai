import numpy as np
from nopelo_testing import case, check


@case()
def train_has_zero_mean_and_unit_spread(solution):
    rng = np.random.default_rng(0); tr = rng.normal(5, 3, size=(50, 4)); te = rng.normal(50, 9, size=(20, 4))
    a, _ = solution.standardise_split(tr, te)
    check.value(a.mean(axis=0), np.zeros(4), atol=1e-9)
    check.value(a.std(axis=0), np.ones(4), atol=1e-9)


@case()
def test_uses_the_training_statistics(solution):
    rng = np.random.default_rng(1); tr = rng.normal(size=(30, 2)); te = rng.normal(10, 4, size=(10, 2))
    _, b = solution.standardise_split(tr, te)
    check.value(b, (te - tr.mean(0)) / tr.std(0))


@case()
def changing_the_test_set_never_changes_train(solution):
    rng = np.random.default_rng(2); tr = rng.normal(size=(25, 3)); te = rng.normal(size=(8, 3))
    a, _ = solution.standardise_split(tr, te)
    b, _ = solution.standardise_split(tr, te * 100 + 7)
    check.value(a, b)


@case(check_type="edge")
def a_constant_training_column_is_only_centred(solution):
    tr = np.array([[1.0, 4.0], [3.0, 4.0]]); te = np.array([[2.0, 9.0]])
    a, b = solution.standardise_split(tr, te)
    check.finite(a); check.finite(b)
    check.value(b[0], [0.0, 5.0])


@case(check_type="shape")
def shapes_are_kept(solution):
    a, b = solution.standardise_split(np.ones((6, 3)), np.ones((2, 3)))
    check.shape(a, (6, 3)); check.shape(b, (2, 3))
