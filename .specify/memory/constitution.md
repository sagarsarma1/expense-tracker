<!-- Sync Impact Report:
Version change: 1.0.0 → 1.1.0
List of modified principles:
  - V. Observability, VI. Versioning & Breaking Changes, VII. Simplicity → V. Observability, VI. Clean Code (NON-NEGOTIABLE), VII. Delightful User Experience
Added sections: None
Removed sections: None
Templates requiring updates:
  - .specify/templates/plan-template.md ⚠ pending
  - .specify/templates/spec-template.md ⚠ pending
  - .specify/templates/tasks-template.md ⚠ pending
  - .specify/templates/commands/*.md ⚠ pending
  - README.md ⚠ pending
Follow-up TODOs:
  - TODO(RATIFICATION_DATE): Original adoption date unknown
-->
# Expense Tracker Constitution

## Core Principles

### I. Library-First
Every feature starts as a standalone library. Libraries MUST be self-contained, independently testable, and documented. A clear purpose is required - no organizational-only libraries.

### II. CLI Interface
Every library MUST expose functionality via CLI. Text in/out protocol: stdin/args → stdout, errors → stderr. Support JSON + human-readable formats.

### III. Test-First (NON-NEGOTIABLE)
TDD is mandatory: Tests written → User approved → Tests fail → Then implement. The Red-Green-Refactor cycle MUST be strictly enforced.

### IV. Integration Testing
Focus areas requiring integration tests: New library contract tests, Contract changes, Inter-service communication, Shared schemas.

### V. Observability
Text I/O ensures debuggability. Structured logging is required.

### VI. Clean Code (NON-NEGOTIABLE)
Code MUST be readable, maintainable, and self-documenting. Adhere to established coding standards, design patterns, and best practices. Minimize complexity, avoid duplication, and ensure clear separation of concerns.
Rationale: Clean code reduces technical debt, improves collaboration, and facilitates easier debugging and future enhancements, leading to a more robust and sustainable project.

### VII. Delightful User Experience
User interfaces MUST be intuitive, responsive, and aesthetically pleasing. Prioritize user feedback, accessibility standards, and performance optimization to ensure a seamless and enjoyable interaction.
Rationale: A delightful user experience drives adoption, increases user satisfaction, and reinforces the value proposition of the application.

## Additional Constraints

Technology stack requirements, compliance standards, deployment policies, etc.

## Development Workflow

Code review requirements, testing gates, deployment approval process, etc.

## Governance
Constitution supersedes all other practices. Amendments require documentation, approval, and a migration plan.
All PRs/reviews MUST verify compliance. Complexity MUST be justified. Use [GUIDANCE_FILE] for runtime development guidance.

**Version**: 1.1.0 | **Ratified**: TODO(RATIFICATION_DATE): Original adoption date unknown | **Last Amended**: 2025-11-07
