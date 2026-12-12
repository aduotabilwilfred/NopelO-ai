def dot(a, b):
    # Correct for equal lengths, but zip() silently drops extra entries instead of raising.
    return float(sum(x * y for x, y in zip(a, b)))
