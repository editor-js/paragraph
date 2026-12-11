# Changelog

## 2.11.10-rc.2

### Fixed
- `merge()` keeps a trailing visually-empty last line and appends into it (replacing `<br>`), instead of removing that line

## 2.11.10-rc.1

### Fixed
- `merge()` appends incoming text into the deepest last line `<div>` instead of as a root sibling after it
