# Changelog

## Unreleased

### Fixed
- `merge()` uses line-glue semantics: join the last current line with the first fragment line (unwrap a leading div-line; strip a single trailing `<br>` that is not a line; keep empty last lines and `<br>`-separated fragment lines)
- `save()` normalizes browser div-lines into `<br>`-separated lines so sanitizer does not collapse them
- `merge()` keeps a remaining empty `<br>` line when gluing into `<br><br>` (only clear empty line divs, not the root)
- `merge()` treats collapsed whitespace next to a soft `<br>` (`abc<br>␠`, `␠<br>abc`) like a bare `<br>` for line glue

## 2.11.10-rc.2

### Added
- `destroy()` method that removes the `keyup` listener from the Paragraph element when the block is destroyed

## 2.11.10-rc.1

### Fixed
- `merge()` appends incoming text into the deepest last line `<div>` instead of as a root sibling after it
