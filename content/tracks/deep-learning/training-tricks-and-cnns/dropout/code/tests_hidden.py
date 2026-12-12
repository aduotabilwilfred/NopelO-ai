import numpy as np
from nopelo_testing import case, check


@case()
def survivors_are_scaled_up(solution):
    out, _ = solution.dropout_forward(np.array([3.0]), 0.75, np.array([0.9]))
    check.value(out, [12.0])


@case()
def a_draw_exactly_equal_to_p_is_kept(solution):
    out, mask = solution.dropout_forward(np.array([1.0, 1.0]), 0.5, np.array([0.5, 0.4999]))
    check.value(mask, [1, 0])


@case()
def p_zero_changes_nothing(solution):
    x = np.array([[1.0, -2.0], [3.0, 4.0]])
    out, mask = solution.dropout_forward(x, 0.0, np.zeros((2, 2)))
    check.value(out, x)
    check.value(mask, np.ones((2, 2)))


@case()
def the_expected_value_is_preserved(solution):
    rng = np.random.default_rng(0)
    x = np.ones(200000)
    out, _ = solution.dropout_forward(x, 0.3, rng.random(200000))
    check.value(float(out.mean()), 1.0, atol=0.01)


@case()
def a_larger_p_drops_more_units(solution):
    u = np.random.default_rng(1).random(1000)
    _, m1 = solution.dropout_forward(np.ones(1000), 0.2, u)
    _, m2 = solution.dropout_forward(np.ones(1000), 0.7, u)
    check.value(bool(m2.sum() < m1.sum()), True)


@case()
def backward_uses_the_same_mask_and_scale(solution):
    _, mask = solution.dropout_forward(np.array([2.0, 4.0, 6.0, 8.0]), 0.5, np.array([0.9, 0.1, 0.6, 0.3]))
    check.value(solution.dropout_backward(np.array([1.0, 1.0, 1.0, 1.0]), mask, 0.5), [2, 0, 2, 0])
    check.value(solution.dropout_backward(np.array([1.0, 5.0, -1.0, 3.0]), mask, 0.5), [2, 0, -2, 0])


@case()
def backward_matches_a_finite_difference(solution):
    x = np.array([1.0, 2.0, 3.0]); u = np.array([0.2, 0.9, 0.8]); G = np.array([0.5, -1.0, 2.0])
    _, mask = solution.dropout_forward(x, 0.4, u)
    g = solution.dropout_backward(G, mask, 0.4)
    f = lambda v: float(np.sum(solution.dropout_forward(v, 0.4, u)[0] * G))
    num = np.array([(f(x + e) - f(x - e)) / 2e-6 for e in np.eye(3) * 1e-6])
    check.value(g, num, atol=1e-6)


@case()
def the_inputs_are_not_changed(solution):
    x = np.array([1.0, 2.0]); u = np.array([0.1, 0.9])
    solution.dropout_forward(x, 0.5, u)
    check.value(x, [1, 2])
    check.value(u, [0.1, 0.9])


@case(check_type="shape")
def output_shapes(solution):
    out, mask = solution.dropout_forward(np.ones((3, 4)), 0.5, np.full((3, 4), 0.6))
    check.shape(out, (3, 4))
    check.shape(mask, (3, 4))


@case(check_type="edge")
def p_of_one_raises(solution):
    check.raises(lambda: solution.dropout_forward(np.ones(2), 1.0, np.ones(2)), ValueError)


@case(check_type="edge")
def a_negative_p_raises(solution):
    check.raises(lambda: solution.dropout_forward(np.ones(2), -0.1, np.ones(2)), ValueError)


@case(check_type="edge")
def a_shape_mismatch_raises(solution):
    check.raises(lambda: solution.dropout_forward(np.ones(3), 0.5, np.ones(2)), ValueError)


@case(check_type="edge")
def backward_validates_p(solution):
    check.raises(lambda: solution.dropout_backward(np.ones(2), np.ones(2), 1.0), ValueError)
