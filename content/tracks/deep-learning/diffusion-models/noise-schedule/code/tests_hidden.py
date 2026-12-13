import numpy as np
from nopelo_testing import case, check


@case(check_type="shape")
def one_entry_per_step(solution):
    check.shape(solution.noise_schedule(50), (50,))


@case()
def the_first_entry_is_one_minus_beta_start(solution):
    out = solution.noise_schedule(10, 0.01, 0.2)
    check.value(out[0], 0.99)


@case()
def the_last_entry_is_the_product_of_every_alpha(solution):
    betas = np.linspace(0.001, 0.05, 20)
    check.value(solution.noise_schedule(20, 0.001, 0.05)[-1], np.prod(1 - betas))


@case()
def it_decreases_and_stays_in_zero_one(solution):
    out = solution.noise_schedule(1000)
    check.value(bool(np.all(np.diff(out) < 0) and out[0] < 1 and out[-1] > 0), True)
    check.value(bool(out[-1] < 0.001), True)


@case()
def the_default_schedule_matches_a_loop(solution):
    betas = np.linspace(1e-4, 0.02, 100)
    exp = []; acc = 1.0
    for b in betas:
        acc *= 1.0 - b; exp.append(acc)
    check.value(solution.noise_schedule(100), exp)


@case()
def a_single_step(solution):
    check.value(solution.noise_schedule(1, 0.25, 0.5), [0.75])


@case()
def a_constant_schedule_decays_geometrically(solution):
    check.value(solution.noise_schedule(4, 0.5, 0.5), [0.5, 0.25, 0.125, 0.0625])


@case(check_type="edge")
def a_beta_of_one_or_more_raises(solution):
    check.raises(lambda: solution.noise_schedule(5, 0.1, 1.0), ValueError)


@case(check_type="edge")
def a_reversed_range_raises(solution):
    check.raises(lambda: solution.noise_schedule(5, 0.3, 0.1), ValueError)


@case(check_type="edge")
def zero_steps_raise(solution):
    check.raises(lambda: solution.noise_schedule(0), ValueError)
