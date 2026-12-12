import numpy as np
from nopelo_testing import case, check


@case()
def the_parts_add_up_to_the_error(solution):
    rng = np.random.default_rng(0)
    preds = rng.normal(size=(7, 10)) + np.linspace(0, 2, 10)
    y = np.linspace(0, 3, 10)
    b, v, m = solution.bias_variance(preds, y)
    check.value(b + v, m)


@case()
def a_stable_but_wrong_model_is_all_bias(solution):
    preds = np.array([[5.0, 5.0], [5.0, 5.0], [5.0, 5.0]])
    check.value(solution.bias_variance(preds, np.array([3.0, 4.0])), [2.5, 0.0, 2.5])


@case()
def an_unbiased_but_unstable_model_is_all_variance(solution):
    preds = np.array([[1.0, 1.0], [3.0, 3.0]])
    check.value(solution.bias_variance(preds, np.array([2.0, 2.0])), [0.0, 1.0, 1.0])


@case()
def one_model_has_zero_variance(solution):
    b, v, m = solution.bias_variance(np.array([[1.0, 2.0, 3.0]]), np.array([2.0, 2.0, 2.0]))
    check.value(v, 0.0)
    check.value(b, 2 / 3)
    check.value(m, 2 / 3)


@case()
def variance_is_the_population_variance(solution):
    preds = np.array([[0.0], [2.0], [4.0]])
    check.value(solution.bias_variance(preds, np.array([2.0]))[1], 8 / 3)


@case()
def models_are_rows_and_points_are_columns(solution):
    preds = np.array([[1.0, 10.0], [3.0, 10.0]])
    b, v, m = solution.bias_variance(preds, np.array([2.0, 10.0]))
    check.value([b, v, m], [0.0, 0.5, 0.5])


@case()
def errors_in_opposite_directions_do_not_cancel_in_the_bias(solution):
    preds = np.array([[1.0, 5.0], [1.0, 5.0]])
    check.value(solution.bias_variance(preds, np.array([2.0, 4.0]))[0], 1.0)


@case()
def the_inputs_are_not_changed(solution):
    preds = np.array([[1.0, 2.0], [3.0, 4.0]])
    y = np.array([2.0, 3.0])
    solution.bias_variance(preds, y)
    check.value(preds, [[1, 2], [3, 4]])
    check.value(y, [2, 3])


@case(check_type="shape")
def three_scalars(solution):
    out = solution.bias_variance(np.ones((2, 3)), np.ones(3))
    check.value(len(out), 3)
    check.shape(np.asarray(out[1]), ())


@case(check_type="edge")
def a_point_count_mismatch_raises(solution):
    check.raises(lambda: solution.bias_variance(np.ones((2, 3)), np.ones(4)), ValueError)


@case(check_type="edge")
def a_one_dimensional_preds_raises(solution):
    check.raises(lambda: solution.bias_variance(np.ones(3), np.ones(3)), ValueError)


@case(check_type="edge")
def no_models_raises(solution):
    check.raises(lambda: solution.bias_variance(np.ones((0, 3)), np.ones(3)), ValueError)
