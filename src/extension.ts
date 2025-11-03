import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
    console.log('GitHub Actions Local Path Completion extension is now active');

    const provider = new GitHubActionsLocalPathCompletionProvider();

    const disposable = vscode.languages.registerCompletionItemProvider(
        { language: 'yaml', pattern: '**/*.{yml,yaml}' },
        provider,
        '.', // trigger completion after '.'
        '/'  // trigger completion after '/'
    );

    context.subscriptions.push(disposable);
}

export function deactivate() {}

class GitHubActionsLocalPathCompletionProvider implements vscode.CompletionItemProvider {

    provideCompletionItems(
        document: vscode.TextDocument,
        position: vscode.Position,
        token: vscode.CancellationToken,
        context: vscode.CompletionContext
    ): vscode.ProviderResult<vscode.CompletionItem[] | vscode.CompletionList> {

        // Get the line text up to the cursor position
        const lineText = document.lineAt(position).text.substring(0, position.character);

        // Check if this is a GitHub Actions workflow file
        if (!this.isGitHubActionsFile(document)) {
            return [];
        }

        // Check if we're in a 'uses:' context with a local path
        const usesMatch = lineText.match(/uses:\s*['"]?(\.\/[^'"]*)/);
        if (!usesMatch) {
            return [];
        }

        const partialPath = usesMatch[1]; // e.g., "./" or "./some/path"

        // Get the workspace folder
        const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
        if (!workspaceFolder) {
            return [];
        }

        const workspacePath = workspaceFolder.uri.fsPath;

        // Determine the base directory for path completion
        const relativePath = partialPath.substring(2); // Remove "./"
        const basePath = path.join(workspacePath, relativePath);

        // Get the directory to search in
        let searchDir: string;
        let prefix: string;

        if (relativePath.endsWith('/') || relativePath === '') {
            // User typed "./" or "./some/path/"
            searchDir = basePath;
            prefix = partialPath;
        } else {
            // User is typing a directory/file name
            searchDir = path.dirname(basePath);
            prefix = path.dirname(partialPath);
            if (prefix === '.') {
                prefix = './';
            } else {
                prefix = prefix + '/';
            }
        }

        // Check if the directory exists
        if (!fs.existsSync(searchDir)) {
            return [];
        }

        const completionItems: vscode.CompletionItem[] = [];

        try {
            const entries = fs.readdirSync(searchDir, { withFileTypes: true });

            for (const entry of entries) {
                // Skip hidden files and common non-action directories
                if (entry.name.startsWith('.') ||
                    entry.name === 'node_modules' ||
                    entry.name === 'dist' ||
                    entry.name === 'out') {
                    continue;
                }

                if (entry.isDirectory()) {
                    const fullPath = path.join(searchDir, entry.name);
                    const hasActionFile = this.hasActionFile(fullPath);

                    const item = new vscode.CompletionItem(
                        entry.name,
                        vscode.CompletionItemKind.Folder
                    );

                    item.insertText = entry.name + '/';
                    item.command = {
                        command: 'editor.action.triggerSuggest',
                        title: 'Re-trigger completions'
                    };

                    if (hasActionFile) {
                        item.label = `${entry.name} (action)`;
                        item.detail = 'GitHub Action directory';
                        item.sortText = '0' + entry.name; // Sort action directories first
                    } else {
                        item.detail = 'Directory';
                        item.sortText = '1' + entry.name;
                    }

                    completionItems.push(item);
                } else if (entry.isFile()) {
                    // For files, only show if they might be relevant
                    if (entry.name === 'action.yml' || entry.name === 'action.yaml') {
                        const item = new vscode.CompletionItem(
                            entry.name,
                            vscode.CompletionItemKind.File
                        );
                        item.insertText = entry.name;
                        item.detail = 'GitHub Action file';
                        item.sortText = '0' + entry.name;
                        completionItems.push(item);
                    }
                }
            }
        } catch (error) {
            console.error('Error reading directory:', error);
            return [];
        }

        return completionItems;
    }

    /**
     * Check if the document is likely a GitHub Actions workflow file
     */
    private isGitHubActionsFile(document: vscode.TextDocument): boolean {
        // Check if file is in .github/workflows/ directory
        const filePath = document.uri.fsPath;
        if (filePath.includes('.github/workflows') || filePath.includes('.github\\workflows')) {
            return true;
        }

        // Check if the document contains GitHub Actions keywords
        const text = document.getText();
        const hasWorkflowKeywords = /\b(on:|jobs:|steps:|uses:|runs-on:)/m.test(text);

        return hasWorkflowKeywords;
    }

    /**
     * Check if a directory contains action.yml or action.yaml
     */
    private hasActionFile(dirPath: string): boolean {
        try {
            const files = fs.readdirSync(dirPath);
            return files.includes('action.yml') || files.includes('action.yaml');
        } catch {
            return false;
        }
    }
}
