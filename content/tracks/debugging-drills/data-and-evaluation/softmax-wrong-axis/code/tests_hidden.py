import numpy as np
from nopelo_testing import case, check


@case()
def matches_a_reference(solution):
    z = np.random.default_rng(0).normal(size=(6, 4))
    ref = np.exp(z) / np.exp(z).sum(1, keepdims=True)
    probs, cls = solution.predict(z)
    check.value(probs, ref)
    check.value(cls, ref.argmax(1))


@case()
def a_single_example_is_not_all_ones(solution):
    probs, _ = solution.predict([[0.0, 0.0, 0.0, 0.0]])
    check.value(probs, [[0.25, 0.25, 0.25, 0.25]])


@case()
def an_example_does_not_depend_on_the_others(solution):
    a = np.array([[1.0, 2.0, 3.0]]); b = np.vstack([a, [[9.0, 0.0, -4.0]]])
    check.value(solution.predict(b)[0][0], solution.predict(a)[0][0])


@case(check_type="stability")
def large_logits_stay_finite(solution):
    probs, cls = solution.predict([[1000.0, 0.0], [0.0, 2000.0]])
    check.finite(probs)
    check.value(cls, [0, 1])


@case()
def the_class_is_the_largest_logit_in_its_row(solution):
    _, cls = solution.predict([[0.1, 0.9], [3.0, -1.0], [0.0, 0.0]])
    check.value(cls[:2], [1, 0])


@case(check_type="shape")
def one_class_per_example(solution):
    probs, cls = solution.predict(np.zeros((5, 3)))
    check.shape(probs, (5, 3)); check.shape(cls, (5,))
