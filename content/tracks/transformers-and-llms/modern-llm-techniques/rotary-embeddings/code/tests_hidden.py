import numpy as np
from nopelo_testing import case, check


@case()
def position_zero_changes_nothing(solution):
    x = np.random.default_rng(0).normal(size=(3, 4))
    check.value(solution.rope(x, np.zeros(3)), x)


@case()
def the_length_of_every_vector_is_kept(solution):
    x = np.random.default_rng(1).normal(size=(5, 8))
    out = solution.rope(x, np.arange(5.0))
    check.value(np.linalg.norm(out, axis=1), np.linalg.norm(x, axis=1))


@case()
def pairs_rotate_at_different_speeds(solution):
    x = np.array([[1.0, 0.0, 1.0, 0.0]])
    out = solution.rope(x, np.array([2.0]), base=100.0)
    f1 = 100.0 ** (-2.0 / 4)
    check.value(out, [[np.cos(2.0), np.sin(2.0), np.cos(2.0 * f1), np.sin(2.0 * f1)]])


@case()
def the_score_depends_only_on_the_distance(solution):
    rng = np.random.default_rng(2)
    q = rng.normal(size=(1, 8)); k = rng.normal(size=(1, 8))
    def score(m, n):
        return float(solution.rope(q, np.array([float(m)]))[0] @ solution.rope(k, np.array([float(n)]))[0])
    check.value(score(5, 2), score(13, 10))
    check.value(score(7, 7), score(0, 0))
    check.value(bool(abs(score(5, 2) - score(5, 3)) > 1e-6), True)


@case()
def matches_a_loop_over_pairs(solution):
    rng = np.random.default_rng(3)
    x = rng.normal(size=(4, 6)); pos = np.array([0.0, 1.0, 5.0, 9.0])
    exp = np.zeros_like(x)
    for r in range(4):
        for i in range(3):
            th = pos[r] * 10000.0 ** (-2.0 * i / 6)
            a, b = x[r, 2 * i], x[r, 2 * i + 1]
            exp[r, 2 * i] = a * np.cos(th) - b * np.sin(th)
            exp[r, 2 * i + 1] = a * np.sin(th) + b * np.cos(th)
    check.value(solution.rope(x, pos), exp)


@case()
def the_positions_are_used_not_the_row_index(solution):
    x = np.array([[1.0, 0.0], [1.0, 0.0]])
    out = solution.rope(x, np.array([0.0, 0.0]))
    check.value(out, x)


@case()
def the_inputs_are_not_changed(solution):
    x = np.ones((2, 4)); p = np.array([1.0, 2.0])
    solution.rope(x, p)
    check.value(x, np.ones((2, 4)))
    check.value(p, [1, 2])


@case(check_type="shape")
def output_shape(solution):
    check.shape(solution.rope(np.ones((7, 8)), np.arange(7.0)), (7, 8))


@case(check_type="edge")
def an_odd_dimension_raises(solution):
    check.raises(lambda: solution.rope(np.ones((1, 3)), np.arange(1.0)), ValueError)


@case(check_type="edge")
def a_positions_length_mismatch_raises(solution):
    check.raises(lambda: solution.rope(np.ones((2, 4)), np.arange(1.0)), ValueError)
