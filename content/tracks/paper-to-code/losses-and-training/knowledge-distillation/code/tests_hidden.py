import numpy as np
from nopelo_testing import case, check


def _ref(z, v, y, T, a):
    s = lambda m: np.exp(m) / np.exp(m).sum(-1, keepdims=True)
    soft = -(s(v / T) * np.log(s(z / T))).sum(-1).mean()
    return a * T * T * soft + (1 - a) * -np.log(s(z)[np.arange(len(y)), y]).mean()


@case()
def matches_the_equation(solution):
    r = np.random.default_rng(0); z, v, y = r.normal(size=(6, 4)), r.normal(size=(6, 4)), r.integers(0, 4, 6)
    for T, a in ((1.0, 0.5), (4.0, 0.9), (0.5, 0.3)):
        check.value(solution.distillation_loss(z, v, y, T, a), _ref(z, v, y, T, a))


@case()
def a_perfect_student_reaches_the_teachers_entropy(solution):
    v = np.array([[2.0, 0.0, -1.0]]); p = np.exp(v / 2) / np.exp(v / 2).sum()
    check.value(solution.distillation_loss(v, v, [0], 2.0, 1.0), -4 * (p * np.log(p)).sum())


@case()
def the_soft_gradient_keeps_its_size_as_t_grows(solution):
    z, v = np.array([[1.0, 0.0, -1.0]]), np.array([[0.0, 1.0, -1.0]]); d = np.array([[1e-4, 0, 0]])
    g = [(solution.distillation_loss(z + d, v, [0], T, 1.0) - solution.distillation_loss(z - d, v, [0], T, 1.0)) / 2e-4 for T in (20.0, 40.0)]
    check.value(g[1] / g[0], 1.0, atol=0.05)


@case(check_type="stability")
def large_logits_stay_finite(solution):
    check.finite(solution.distillation_loss([[4000.0, 0.0]], [[0.0, 4000.0]], [1], 1.0, 0.5))


@case(check_type="edge")
def the_inputs_are_left_alone(solution):
    z, v = np.array([[1.0, 2.0]]), np.array([[3.0, 1.0]])
    solution.distillation_loss(z, v, [0], 2.0, 0.5)
    check.value([z, v], [[[1.0, 2.0]], [[3.0, 1.0]]])
