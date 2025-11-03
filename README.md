# GitHub Actions Local Path Completion

A Visual Studio Code extension that provides intelligent auto-completion for local paths in GitHub Actions workflow files when using `uses: ./`.

## Features

- **Smart Path Completion**: Automatically suggests directories and files when typing local paths in `uses:` fields
- **Action Detection**: Highlights directories containing `action.yml` or `action.yaml` files
- **Context-Aware**: Only activates in GitHub Actions workflow YAML files
- **Automatic Triggering**: Completion suggestions appear as you type after `./`

## Usage

1. Open a GitHub Actions workflow file (`.github/workflows/*.yml` or any YAML file with workflow syntax)
2. In a `uses:` field, type `./` to reference a local action
3. The extension will automatically suggest available directories and files
4. Directories containing action files are marked with `(action)` label and sorted first

### Example

```yaml
name: My Workflow

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: ./  # <-- Start typing here for auto-completion
```

When you type `./`, the extension will show:
- Directories containing `action.yml` or `action.yaml` (marked as "action")
- Other directories (if any)
- Relevant files in the current path

## Installation

### From Source

1. Clone this repository
2. Run `npm install` to install dependencies
3. Run `npm run compile` to build the extension
4. Press `F5` in VS Code to open a new window with the extension loaded

### From VSIX (when published)

1. Download the `.vsix` file
2. In VS Code, go to Extensions view
3. Click on the `...` menu and select "Install from VSIX..."
4. Select the downloaded file

## Development

### Building

```bash
npm install
npm run compile
```

### Running in Development

1. Open this folder in VS Code
2. Press `F5` to open a new VS Code window with the extension loaded
3. Create or open a GitHub Actions workflow file
4. Test the completion by typing `uses: ./`

### Packaging

```bash
npm install -g @vscode/vsce
vsce package
```

## How It Works

The extension:
1. Registers a `CompletionItemProvider` for YAML files
2. Detects when you're editing a GitHub Actions workflow file
3. Parses the line to check if you're in a `uses:` context with a local path (`./`)
4. Scans the workspace directory structure
5. Provides completion suggestions based on available directories and files
6. Prioritizes directories containing action definition files

## Requirements

- Visual Studio Code version 1.75.0 or higher
- A workspace with GitHub Actions workflow files

## Known Limitations

- Only supports local paths starting with `./`
- Does not validate if the referenced action is properly structured
- Performance may vary with very large directory structures

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT

## Release Notes

### 0.0.1

Initial release:
- Basic local path completion for `uses: ./` in GitHub Actions workflows
- Action directory detection
- Smart sorting of completion items
