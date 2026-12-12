# Changelog

## Unreleased

### Fixed
- `save()` normalizes browser div-lines into `<br>`-separated lines so sanitizer does not collapse them

## 2.11.10-rc.2

### Fixed
- `merge()` uses line-glue semantics: join the last current line with the first fragment line (unwrap a leading div-line; strip a single trailing `<br>` that is not a line; keep empty last lines and `<br>`-separated fragment lines)

## 2.11.10-rc.1

### Fixed
- `merge()` appends incoming text into the deepest last line `<div>` instead of as a root sibling after it
