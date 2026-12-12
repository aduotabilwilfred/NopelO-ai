import numpy as np
from nopelo_testing import case, check


@case()
def a_perfect_model(solution):
    y = np.array([1.0, 4.0, 2.0])
    check.value(solution.regression_metrics(y, y.copy()), [0.0, 0.0, 1.0])


@case()
def always_guessing_the_mean_scores_zero(solution):
    y = np.array([1.0, 2.0, 3.0, 6.0])
    check.value(solution.regression_metrics(y, np.full(4, y.mean()))[2], 0.0, atol=1e-12)


@case()
def a_bad_model_has_a_negative_r2(solution):
    y = np.array([1.0, 2.0, 3.0])
    check.value(solution.regression_metrics(y, np.array([3.0, 3.0, 0.0]))[2], 1 - 14 / 2)


@case()
def mse_and_mae_are_not_the_same(solution):
    mse, mae, _ = solution.regression_metrics(np.array([0.0, 0.0]), np.array([3.0, 1.0]))
    check.value(mse, 5.0)
    check.value(mae, 2.0)


@case()
def errors_in_either_direction_do_not_cancel(solution):
    mse, mae, _ = solution.regression_metrics(np.array([0.0, 0.0]), np.array([1.0, -1.0]))
    check.value(mae, 1.0)
    check.value(mse, 1.0)


@case()
def r2_uses_the_mean_of_the_truth(solution):
    y = np.array([10.0, 20.0, 30.0, 40.0])
    p = np.array([12.0, 18.0, 33.0, 38.0])
    expected = 1 - np.sum((p - y) ** 2) / np.sum((y - 25.0) ** 2)
    check.value(solution.regression_metrics(y, p)[2], expected)


@case()
def random_data_matches_a_direct_calculation(solution):
    rng = np.random.default_rng(0)
    y = rng.normal(size=20)
    p = y + rng.normal(size=20) * 0.5
    mse, mae, r2 = solution.regression_metrics(y, p)
    check.value(mse, np.mean((p - y) ** 2))
    check.value(mae, np.mean(np.abs(p - y)))
    check.value(r2, 1 - np.sum((p - y) ** 2) / np.sum((y - y.mean()) ** 2))


@case()
def the_inputs_are_not_changed(solution):
    y = np.array([1.0, 2.0, 3.0])
    p = np.array([1.5, 2.5, 3.5])
    solution.regression_metrics(y, p)
    check.value(y, [1, 2, 3])
    check.value(p, [1.5, 2.5, 3.5])


@case(check_type="shape")
def three_scalars(solution):
    out = solution.regression_metrics(np.array([1.0, 2.0]), np.array([1.0, 3.0]))
    check.value(len(out), 3)
    check.shape(np.asarray(out[2]), ())


@case(check_type="edge")
def a_constant_target_with_a_perfect_prediction(solution):
    out = solution.regression_metrics(np.array([4.0, 4.0, 4.0]), np.array([4.0, 4.0, 4.0]))
    check.finite(np.array(out))
    check.value(out[2], 1.0)


@case(check_type="edge")
def a_constant_target_with_a_wrong_prediction(solution):
    out = solution.regression_metrics(np.array([4.0, 4.0, 4.0]), np.array([4.0, 5.0, 4.0]))
    check.finite(np.array(out))
    check.value(out[2], 0.0)


@case(check_type="edge")
def length_mismatch_raises(solution):
    check.raises(lambda: solution.regression_metrics(np.ones(3), np.ones(4)), ValueError)


@case(check_type="edge")
def empty_input_raises(solution):
    check.raises(lambda: solution.regression_metrics(np.array([]), np.array([])), ValueError)
