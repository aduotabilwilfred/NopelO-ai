import numpy as np
from nopelo_testing import case, check


@case()
def a_calibrated_model_has_low_error(solution):
    rng = np.random.default_rng(0)
    p = rng.uniform(size=20000)
    y = (rng.uniform(size=20000) < p).astype(int)
    check.value(bool(solution.expected_calibration_error(p, y, 10) < 0.02), True)


@case()
def an_overconfident_model_has_high_error(solution):
    rng = np.random.default_rng(1)
    y = rng.integers(0, 2, size=5000)
    p = np.where(y == 1, 0.99, 0.99)
    check.value(solution.expected_calibration_error(p, y, 10), abs(0.99 - y.mean()), atol=1e-6)


@case()
def matches_a_reference(solution):
    rng = np.random.default_rng(2)
    p = rng.uniform(size=300)
    y = (rng.uniform(size=300) < p ** 2).astype(int)
    bins = 7
    ref = 0.0
    for b in range(bins):
        lo, hi = b / bins, (b + 1) / bins
        m = (p >= lo) & ((p < hi) if b < bins - 1 else (p <= hi))
        if m.any():
            ref += m.mean() * abs(p[m].mean() - y[m].mean())
    check.value(solution.expected_calibration_error(p, y, bins), ref)


@case()
def weights_by_bin_size(solution):
    # 1 sample with gap 1 and 3 samples with gap 0, in separate bins
    p = [0.0, 0.9, 0.9, 0.9]
    y = [1, 1, 1, 1]
    check.value(solution.expected_calibration_error(p, y, 2), 0.25 * 1.0 + 0.75 * 0.1)


@case()
def uses_the_given_number_of_bins(solution):
    p = [0.1, 0.4, 0.6, 0.9]
    y = [0, 1, 0, 1]
    one = solution.expected_calibration_error(p, y, 1)
    check.value(one, abs(np.mean(p) - np.mean(y)))


@case(check_type="edge")
def a_probability_of_one_is_in_the_last_bin(solution):
    check.value(solution.expected_calibration_error([1.0, 1.0], [1, 0], 10), 0.5)


@case(check_type="edge")
def a_probability_of_zero(solution):
    check.value(solution.expected_calibration_error([0.0, 0.0], [0, 0], 5), 0.0)


@case(check_type="edge")
def probabilities_out_of_range_raise(solution):
    check.raises(lambda: solution.expected_calibration_error([1.2], [1], 5), ValueError)


@case(check_type="edge")
def labels_must_be_binary(solution):
    check.raises(lambda: solution.expected_calibration_error([0.5], [2], 5), ValueError)


@case(check_type="edge")
def mismatched_lengths_raise(solution):
    check.raises(lambda: solution.expected_calibration_error([0.5, 0.6], [1], 5), ValueError)
