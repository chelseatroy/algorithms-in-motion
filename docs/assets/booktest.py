"""Helpers for the "Your turn" exercises' tests. The worker makes this importable before any cell runs.

The tests run against whatever the reader wrote, never against the book's solution, so any correct code
passes. These helpers make a failure explain itself in plain English, and let a test check the approach
(for example "binary search looks at about 20 items, not a million") as well as the answers.
"""


class TestFailed(Exception):
    """A test that didn't pass. The worker shows only its message, without a traceback."""


def fail(message):
    raise TestFailed(message)


def expect(got, want, call, hint=None):
    """Fail with "call should return want, but your code returned got" (and a hint) unless got == want."""
    if got != want:
        message = f"{call} should return {want!r}, but your code returned {got!r}."
        if hint:
            message += "\n\n" + hint
        fail(message)


class WatchedList(list):
    """A list that counts how many items the code reads, however it reads them."""

    def __init__(self, items):
        super().__init__(items)
        self.reads = 0

    def __getitem__(self, i):
        if isinstance(i, slice):
            part = super().__getitem__(i)
            self.reads += len(part)
            return part
        self.reads += 1
        return super().__getitem__(i)

    def __iter__(self):
        for x in super().__iter__():
            self.reads += 1
            yield x

    def __contains__(self, x):
        return any(y == x for y in self)

    def index(self, x, *args):
        for i, y in enumerate(self):
            if y == x:
                return i
        raise ValueError(f"{x!r} is not in list")

    def count(self, x):
        return sum(1 for y in self if y == x)


class WatchedStr(str):
    """A string that counts the characters the code reads by indexing or slicing it."""

    def __new__(cls, s):
        obj = super().__new__(cls, s)
        obj.reads = 0
        return obj

    def __getitem__(self, i):
        part = super().__getitem__(i)
        self.reads += len(part) if isinstance(i, slice) else 1
        return part

    def __iter__(self):
        for ch in super().__iter__():
            self.reads += 1
            yield ch
