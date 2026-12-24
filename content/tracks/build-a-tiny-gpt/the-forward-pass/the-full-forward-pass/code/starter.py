def block_forward(x, params, i, heads):
    """Block i: attention, then MLP, each with a norm before and a residual add after. Returns (out, cache)."""
    # your code here


def gpt_forward(params, cfg, idx):
    """(B, T) ids to (B, T, vocab) logits. Returns (logits, cache)."""
    # your code here
