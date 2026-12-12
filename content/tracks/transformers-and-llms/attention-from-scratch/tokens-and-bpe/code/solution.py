def bpe_merge(tokens, pair, new_id):
    if len(pair) != 2:
        raise ValueError("pair must have exactly two items")
    if new_id in tokens:
        raise ValueError("new_id is already used")
    a, b = pair
    out = []
    i = 0
    while i < len(tokens):
        if i + 1 < len(tokens) and tokens[i] == a and tokens[i + 1] == b:
            out.append(new_id)
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out
