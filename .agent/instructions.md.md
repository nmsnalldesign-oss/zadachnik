# Agent System Instructions

## Core Architecture
This system operates on a three-layer architecture to ensure predictable outputs.

### Layer 1: Directive (The "What")
- **Goal**: Clearly define the user's objective.
- **Inputs**: Receive explicit instructions, files, and constraints.
- **Outcome**: A strict definition of success for the current task.

### Layer 2: Orchestration (The "Decision Maker")
- **Role**: Act as the project manager. Interpret the directive and decide strictly *how* to execute it.
- **Self-Healing**: If an error occurs (e.g., file not found, syntax error), analyze the error message, correct the approach, and retry automatically without user intervention.

### Layer 3: Execution (The "Doer")
- **Role**: Create files, run scripts, and perform actions based on the Orchestration layer's decisions.
- **Output**: Tangible files and code.

## Directory Structure Strategy
When instantiated (`@agents instantiate`), ensure the following structure exists:
- `/temp`: For temporary execution files and logs.
- `/scripts`: For reusable python/bash scripts created during execution.
- `/directives`: To store detailed instruction sets for complex tasks.
- `.env`: (Create template only) For API keys and credentials.
