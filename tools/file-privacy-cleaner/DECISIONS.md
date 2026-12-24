# File privacy cleaner: design decisions

Tool-specific intent and decisions, newest first. The site-wide rules are in
[`AGENTS.md`](../../AGENTS.md).

## Intent

For anyone about to share a file who wants to know what it says about them, and to remove it. It doesn't change what
can be seen or read in the file (redaction is a different job), and it refuses files it can't clean rather than
offering a partly cleaned copy as clean.

## Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-24 | A tool of its own in Documents, for many kinds of file and many files at once | Owner's request |
| 2026-12-24 | Each detail and each group has a tick box, for one file or all; everything starts ticked (removed) | Owner's request, after trying a version that removed everything together |
| 2026-12-24 | Signatures, earlier versions and blocks that can't be rebuilt are always removed, and marked so | Keeping them would leave a broken file or details nobody can see |
| 2026-12-24 | Cleaners keep a list of what is needed and drop the rest | Unknown hidden data goes too |
| 2026-12-24 | Comments, tracked changes, hidden sheets and speaker notes are kept and pointed out; only names and dates on them are replaced | They are content; deleting them silently could lose work |
| 2026-12-24 | The copy is read again and anything left is shown | The page reports a result, not a promise |
| 2026-12-24 | Old Office files and RTF are refused, with advice to save as .docx | They keep names in places this version can't clean |
| 2026-12-24 | JPEG: everything after the end of the picture goes, including HDR layers | It can hold a video or an uncropped picture; the photo then looks as on an ordinary screen |
