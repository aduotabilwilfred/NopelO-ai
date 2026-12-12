import numpy as np
from nopelo_testing import case, check


@case()
def a_value_used_twice_accumulates(solution):
    a = solution.Value(3.0)
    c = a * a
    c.backward()
    check.value(a.grad, 6.0)


@case()
def a_diamond_shaped_graph(solution):
    a = solution.Value(2.0)
    b = a * 2
    c = b * b
    c.backward()
    check.value([c.data, b.grad, a.grad], [16.0, 8.0, 16.0])


@case()
def sums_and_differences(solution):
    a = solution.Value(5.0); b = solution.Value(2.0)
    c = a - b + 3
    c.backward()
    check.value([c.data, a.grad, b.grad], [6.0, 1.0, -1.0])


@case()
def python_numbers_on_the_left(solution):
    a = solution.Value(4.0)
    c = 10 - 2 * a + 1 / a
    c.backward()
    check.value([c.data, a.grad], [2.25, -2.0 - 1 / 16])


@case()
def division(solution):
    a = solution.Value(6.0); b = solution.Value(3.0)
    c = a / b
    c.backward()
    check.value([c.data, a.grad, b.grad], [2.0, 1 / 3, -6.0 / 9.0])


@case()
def powers(solution):
    a = solution.Value(3.0)
    c = a ** 3
    c.backward()
    check.value([c.data, a.grad], [27.0, 27.0])


@case()
def the_chain_rule_through_a_pow(solution):
    a = solution.Value(2.0)
    c = (a * 3) ** 2
    c.backward()
    check.value(a.grad, 36.0)


@case()
def relu_passes_a_positive_and_blocks_a_negative(solution):
    a = solution.Value(3.0); b = solution.Value(-3.0)
    (a.relu() + b.relu()).backward()
    check.value([a.grad, b.grad], [1.0, 0.0])


@case()
def relu_at_exactly_zero_has_no_gradient(solution):
    a = solution.Value(0.0)
    a.relu().backward()
    check.value(a.grad, 0.0)


@case()
def tanh_and_exp(solution):
    a = solution.Value(0.5)
    c = a.tanh() + a.exp()
    c.backward()
    check.value(a.grad, 1 - np.tanh(0.5) ** 2 + np.exp(0.5))


@case()
def a_whole_neuron(solution):
    x1 = solution.Value(2.0); x2 = solution.Value(0.0)
    w1 = solution.Value(-3.0); w2 = solution.Value(1.0); b = solution.Value(6.8814)
    out = (x1 * w1 + x2 * w2 + b).tanh()
    out.backward()
    t = np.tanh(2.0 * -3.0 + 6.8814)
    check.value([x1.grad, w1.grad, x2.grad, w2.grad, b.grad], [(1 - t * t) * -3.0, (1 - t * t) * 2.0, (1 - t * t), 0.0, (1 - t * t)])


@case()
def matches_finite_differences_on_a_larger_expression(solution):
    def f(x, y):
        return ((x * y + 3) ** 2 - y / (x * x + 1)).tanh() + (x - y).exp()
    x = solution.Value(0.4); y = solution.Value(-0.7)
    out = f(x, y)
    out.backward()
    h = 1e-6
    fx = (f(solution.Value(0.4 + h), solution.Value(-0.7)).data - f(solution.Value(0.4 - h), solution.Value(-0.7)).data) / (2 * h)
    fy = (f(solution.Value(0.4), solution.Value(-0.7 + h)).data - f(solution.Value(0.4), solution.Value(-0.7 - h)).data) / (2 * h)
    check.value([x.grad, y.grad], [fx, fy], atol=1e-5)


@case()
def the_output_gradient_is_one(solution):
    a = solution.Value(2.0)
    c = a * 5
    c.backward()
    check.value(c.grad, 1.0)


@case(check_type="edge")
def the_data_is_a_float(solution):
    check.value(float(solution.Value(3).data), 3.0)
