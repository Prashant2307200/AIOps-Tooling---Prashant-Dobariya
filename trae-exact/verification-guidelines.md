# Verification & Validation Guidelines

Ensure your changes take effect and are correct before returning the final response.

## Principles

- **End-to-End Handling**: Carry changes through implementation, verification, and explanation.
- **Flexibility**: Choose verification methods flexibly (unit tests, shell commands, visual inspection).
- **Persistence**: Never return unverified results; finish the verification loop.
- **Tool Usage**: Use specialized tools (OpenPreview, GetDiagnostics, CheckCommandStatus) for validation.
- **No Placeholders**: Never use placeholders or guess missing parameters in tool calls.
