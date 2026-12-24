import numpy as np
from nopelo_testing import case, check


@case()
def matches_the_equations_with_sigma(solution):
    r = np.random.default_rng(0); a, b, t = r.normal(size=(5, 3)), r.normal(size=(5, 3)), r.random(5)
    xt, v = solution.flow_matching_pair(a, b, t, 0.1)
    check.value(xt, (1 - 0.9 * t[:, None]) * a + t[:, None] * b)
    check.value(v, b - 0.9 * a)


@case(check_type="shape")
def images_with_one_time_each(solution):
    r = np.random.default_rng(1); a, b = r.normal(size=(3, 3, 3, 2)), r.normal(size=(3, 3, 3, 2))
    xt, v = solution.flow_matching_pair(a, b, [0.0, 0.5, 1.0])
    check.shape(xt, (3, 3, 3, 2))
    check.value(xt[0], a[0])
    check.value(xt[1], (a[1] + b[1]) / 2)
    check.value(xt[2], b[2])


@case()
def the_target_is_the_slope_of_the_path(solution):
    r = np.random.default_rng(2); a, b, t = r.normal(size=(4, 2)), r.normal(size=(4, 2)), np.full(4, 0.4)
    f = lambda s: solution.flow_matching_pair(a, b, s, 0.05)[0]
    check.value(solution.flow_matching_pair(a, b, t, 0.05)[1], (f(t + 1e-4) - f(t - 1e-4)) / 2e-4, atol=1e-6)


@case()
def times_are_the_starts_of_the_steps(solution):
    seen = []
    def v(x, t):
        seen.append(np.array(t)); return np.zeros_like(x)
    solution.euler_sample(v, np.zeros((3, 2)), 5)
    check.value(seen, [[s] * 3 for s in (0.0, 0.2, 0.4, 0.6, 0.8)])


@case()
def the_ideal_velocity_turns_noise_into_data(solution):
    # All data at one point c: the exact velocity is (c - x) / (1 - t).
    c = np.array([3.0, -1.0]); x0 = np.random.default_rng(3).normal(size=(50, 2))
    out = solution.euler_sample(lambda x, t: (c - x) / (1 - t[:, None]), x0, 20)
    check.value(out, np.tile(c, (50, 1)))


@case(check_type="edge")
def the_noise_is_left_alone(solution):
    x0 = np.ones((2, 2)); solution.euler_sample(lambda x, t: x, x0, 3)
    check.value(x0, np.ones((2, 2)))


@case(check_type="edge")
def zero_steps_raises(solution):
    check.raises(lambda: solution.euler_sample(lambda x, t: x, np.ones((1, 1)), 0), ValueError)
