# Git Manager Property-Based Tests

## Overview

This directory contains property-based tests for the GitManager component using the `fast-check` library. These tests validate **Property 3: Git Status Consistency** from the design document.

## Property 3: Git Status Consistency

**Property Statement**: For any Git repository path, the returned GitStatus object's hasChanges flag must accurately reflect whether file changes exist.

**Validates Requirements**: 2.2, 2.3

### Test Coverage

The property-based tests verify the following invariants:

#### 1. Core Consistency Property
**Test**: `hasChanges flag must accurately reflect file changes`

Verifies that for any combination of file changes (modified, added, deleted, untracked), the `hasChanges` flag is:
- `true` when any of these arrays contain files
- `false` when all arrays are empty

**Runs**: 100 test cases with randomly generated file lists

#### 2. Empty State Property
**Test**: `hasChanges must be false when no files are changed`

Verifies that when a Git repository has no changes, the `hasChanges` flag is correctly set to `false`.

**Runs**: 10 test cases

#### 3. Non-Empty State Property
**Test**: `hasChanges must be true when files are changed`

Verifies that when any type of change exists (modified, added, deleted, or untracked), the `hasChanges` flag is correctly set to `true`.

**Runs**: 50 test cases across all change types

#### 4. Staged Files Independence
**Test**: `hasChanges should be independent of staged files count`

Verifies that the `hasChanges` flag is not affected by the number of staged files. Staged files represent files already in the staging area, while `hasChanges` should only reflect working directory changes.

**Runs**: 50 test cases with varying staged file counts

#### 5. Ahead/Behind Independence
**Test**: `hasChanges should be independent of ahead/behind counts`

Verifies that the `hasChanges` flag is not affected by the ahead/behind commit counts. These counts represent the difference with the remote branch, while `hasChanges` should only reflect local file changes.

**Runs**: 50 test cases with varying ahead/behind values

## Implementation Details

### Test Strategy

The property tests use `fast-check` to generate random test inputs and verify that the GitManager's `getStatus()` method always produces consistent GitStatus objects. The tests:

1. Generate random file lists for different change types
2. Mock the underlying Git commands to return these file lists
3. Call `GitManager.getStatus()`
4. Verify that the returned `hasChanges` flag matches the expected value

### Arbitraries Used

- **filePathArbitrary**: Generates valid file paths (1-50 characters, no null bytes or slashes)
- **fileListsArbitrary**: Generates combinations of modified, added, deleted, untracked, and staged files
- **changeTypeArbitrary**: Generates one of the four change types (modified, added, deleted, untracked)

### Why Property-Based Testing?

Property-based testing is ideal for this use case because:

1. **Exhaustive Coverage**: Tests hundreds of different file combinations automatically
2. **Edge Case Discovery**: Finds edge cases that might be missed in example-based tests
3. **Specification Verification**: Directly tests the formal property from the design document
4. **Regression Prevention**: Ensures the property holds across all valid inputs

## Running the Tests

```bash
# Run only property tests
npm test -- GitManager.property.test.ts

# Run all GitManager tests (unit + property)
npm test -- GitManager

# Run with verbose output
npm test -- GitManager.property.test.ts --verbose
```

## Dependencies

- `fast-check`: ^3.x - Property-based testing library
- `jest`: ^29.x - Test framework
- `simple-git`: ^3.x - Git operations (mocked in tests)

## Related Files

- `GitManager.ts`: Implementation of Git operations
- `GitManager.test.ts`: Unit tests for GitManager
- `types/index.ts`: TypeScript type definitions including GitStatus
- `design.md`: Design document containing Property 3 specification
- `requirements.md`: Requirements 2.2 and 2.3
