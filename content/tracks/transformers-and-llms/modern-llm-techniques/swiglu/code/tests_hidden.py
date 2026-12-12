import numpy as np
from nopelo_testing import case, check


def _silu(z):
    return z / (1 + np.exp(-z))


@case()
def matches_a_reference_on_random_data(solution):
    rng = np.random.default_rng(0)
    x = rng.normal(size=(4, 3)); Wg = rng.normal(size=(3, 5)); Wu = rng.normal(size=(3, 5)); Wd = rng.normal(size=(5, 2))
    check.value(solution.swiglu_ffn(x, Wg, Wu, Wd), (_silu(x @ Wg) * (x @ Wu)) @ Wd)


@case()
def the_gate_and_up_paths_are_not_interchangeable(solution):
    x = np.array([[1.0]]); out = solution.swiglu_ffn(x, np.array([[3.0]]), np.array([[-2.0]]), np.array([[1.0]]))
    check.value(out, [[_silu(3.0) * -2.0]])


@case()
def a_zero_gate_blocks_everything(solution):
    out = solution.swiglu_ffn(np.array([[5.0, 7.0]]), np.zeros((2, 3)), np.ones((2, 3)), np.ones((3, 2)))
    check.value(out, np.zeros((1, 2)))


@case()
def a_large_positive_gate_acts_like_the_identity(solution):
    out = solution.swiglu_ffn(np.array([[20.0]]), np.array([[1.0]]), np.array([[2.0]]), np.array([[1.0]]))
    check.value(out, [[20 * 40.0]], rtol=1e-6)


@case()
def a_negative_gate_is_small_but_not_exactly_zero(solution):
    out = solution.swiglu_ffn(np.array([[-1.0]]), np.array([[1.0]]), np.array([[1.0]]), np.array([[1.0]]))
    check.value(out, [[_silu(-1.0) * -1.0]])


@case()
def the_down_projection_is_applied(solution):
    out = solution.swiglu_ffn(np.array([[1.0]]), np.array([[0.0]]), np.array([[0.0]]), np.array([[9.0]]))
    check.value(out, [[0.0]])
    out2 = solution.swiglu_ffn(np.array([[1.0]]), np.array([[2.0]]), np.array([[1.0]]), np.array([[10.0]]))
    check.value(out2, [[_silu(2.0) * 10.0]])


@case(check_type="edge")
def silu_is_stable_for_huge_inputs(solution):
    out = solution.swiglu_ffn(np.array([[1000.0], [-1000.0]]), np.array([[1.0]]), np.array([[1.0]]), np.array([[1.0]]))
    check.finite(out)


@case()
def the_inputs_are_not_changed(solution):
    x = np.ones((1, 2)); Wg = np.ones((2, 2)); Wu = np.ones((2, 2)); Wd = np.ones((2, 1))
    solution.swiglu_ffn(x, Wg, Wu, Wd)
    check.value(Wg, np.ones((2, 2)))
    check.value(x, np.ones((1, 2)))


@case(check_type="shape")
def output_shape(solution):
    check.shape(solution.swiglu_ffn(np.ones((6, 3)), np.ones((3, 8)), np.ones((3, 8)), np.ones((8, 4))), (6, 4))


@case(check_type="edge")
def gate_and_up_must_match(solution):
    check.raises(lambda: solution.swiglu_ffn(np.ones((1, 3)), np.ones((3, 4)), np.ones((3, 1)), np.ones((4, 2))), ValueError)


@case(check_type="edge")
def the_down_projection_must_fit(solution):
    check.raises(lambda: solution.swiglu_ffn(np.ones((1, 3)), np.ones((3, 4)), np.ones((3, 4)), np.ones((5, 2))), ValueError)
