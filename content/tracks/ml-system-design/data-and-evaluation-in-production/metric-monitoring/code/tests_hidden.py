import numpy as np
from nopelo_testing import case, check


@case()
def a_quiet_series_never_alerts(solution):
    check.value(solution.ewma_alert([5, 5.1, 4.9, 5.0, 5.2], 0.3, 1.0), -1)


@case()
def compares_before_updating(solution):
    # a jump of 4 with alpha 1 would look like 0 if the baseline absorbed it first
    check.value(solution.ewma_alert([10, 14], 1.0, 3), 1)


@case()
def baseline_is_smoothed_not_the_previous_value(solution):
    # previous value gap is 2.6 (no alert) but the smoothed baseline is lower
    x = [0, 0, 0, 0, 0, 2.9]
    check.value(solution.ewma_alert(x, 0.5, 2.5), 5)
    y = [0, 5, 5, 5, 5, 7.4]
    check.value(solution.ewma_alert(y, 0.1, 2.0), 1)


@case()
def a_slow_drift_is_absorbed_by_a_fast_baseline(solution):
    x = np.linspace(100, 80, 41)
    check.value(solution.ewma_alert(x, 0.5, 3.0), -1)


@case()
def a_slow_baseline_catches_the_drift(solution):
    x = np.linspace(100, 80, 41)
    check.value(bool(solution.ewma_alert(x, 0.05, 3.0) > 0), True)


@case()
def downward_jumps_alert_too(solution):
    check.value(solution.ewma_alert([10, 10, 10, 2], 0.5, 3), 3)


@case()
def returns_the_first_alert(solution):
    check.value(solution.ewma_alert([0, 10, 0, 10], 1.0, 5), 1)


@case()
def returns_a_python_int(solution):
    check.value(isinstance(solution.ewma_alert([1, 9], 0.5, 1), int), True)


@case(check_type="edge")
def a_gap_equal_to_the_threshold_is_not_an_alert(solution):
    check.value(solution.ewma_alert([10, 13], 0.5, 3), -1)


@case(check_type="edge")
def a_single_value_never_alerts(solution):
    check.value(solution.ewma_alert([42], 0.5, 1), -1)


@case(check_type="edge")
def bad_alpha_raises(solution):
    check.raises(lambda: solution.ewma_alert([1, 2], 0, 1), ValueError)
    check.raises(lambda: solution.ewma_alert([1, 2], 1.5, 1), ValueError)


@case(check_type="edge")
def empty_series_raises(solution):
    check.raises(lambda: solution.ewma_alert([], 0.5, 1), ValueError)
