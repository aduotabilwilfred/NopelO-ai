import numpy as np
from nopelo_testing import case, check


def _h(s):
    h = 2166136261
    for b in s.encode():
        h = ((h ^ b) * 16777619) & 0xFFFFFFFF
    return h


@case()
def known_fnv_values(solution):
    # fnv1a("a") = 0xE40C292C, fnv1a("hello") = 0x4F9F2CAB
    one = solution.hash_features(["a"], 1000003)
    check.value(float(np.argmax(one)), float(0xE40C292C % 1000003))
    two = solution.hash_features(["hello"], 1000003)
    check.value(float(np.argmax(two)), float(0x4F9F2CAB % 1000003))


@case()
def counts_add_up_to_the_tokens(solution):
    toks = ["cat", "dog", "cat", "bird", "fish", "dog", "cat"]
    out = solution.hash_features(toks, 16)
    check.value(out.sum(), 7.0)


@case()
def repeated_tokens_accumulate(solution):
    out = solution.hash_features(["x", "x", "x"], 8)
    check.value(out.max(), 3.0)
    check.value(int(np.count_nonzero(out)), 1)


@case()
def matches_a_reference(solution):
    toks = ["user_%d" % i for i in range(50)] + ["a", "b", "a"]
    ref = np.zeros(32)
    for t in toks:
        ref[_h(t) % 32] += 1
    check.value(solution.hash_features(toks, 32), ref)


@case()
def order_does_not_matter(solution):
    a = solution.hash_features(["a", "b", "c", "a"], 8)
    b = solution.hash_features(["c", "a", "a", "b"], 8)
    check.value(a, b)


@case()
def utf8_bytes_are_hashed(solution):
    ref = np.zeros(10)
    ref[_h("Ọlá") % 10] += 1
    check.value(solution.hash_features(["Ọlá"], 10), ref)


@case(check_type="shape")
def one_slot_per_bucket(solution):
    check.shape(solution.hash_features(["a", "b"], 37), (37,))


@case(check_type="edge")
def no_tokens_gives_zeros(solution):
    check.value(solution.hash_features([], 5), [0, 0, 0, 0, 0])


@case(check_type="edge")
def one_bucket_collects_everything(solution):
    check.value(solution.hash_features(["a", "b", "c"], 1), [3.0])


@case(check_type="edge")
def zero_buckets_raise(solution):
    check.raises(lambda: solution.hash_features(["a"], 0), ValueError)
