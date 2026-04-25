// Conventional Commits configuration
// Reference: https://www.conventionalcommits.org/
//
// Part of: Universal Quality Automation System

module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Type is required
    "type-enum": [
      2,
      "always",
      [
        "feat", // New feature
        "fix", // Bug fix
        "docs", // Documentation only
        "style", // Formatting (no code change)
        "refactor", // Code restructure (no feature/fix)
        "perf", // Performance improvement
        "test", // Adding tests
        "build", // Build system/dependencies
        "ci", // CI configuration
        "chore", // Other changes
        "revert", // Revert commit
      ],
    ],
    // Header max length: 72 chars (soft limit 50)
    "header-max-length": [2, "always", 72],
    "subject-max-length": [1, "always", 50], // Warning at 50
    // Subject starts with lowercase
    "subject-case": [2, "always", "lower-case"],
    // No period at end of subject
    "subject-full-stop": [2, "never", "."],
    // Type must be lowercase
    "type-case": [2, "always", "lower-case"],
    // Scope is optional but must be lowercase if present
    "scope-case": [2, "always", "lower-case"],
  },
};
