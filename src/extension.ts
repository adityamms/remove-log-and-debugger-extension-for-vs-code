import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand('cleanLogs.runCleanup', async () => {
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? __dirname;

    if (!workspaceFolder) {
      vscode.window.showErrorMessage('Please open a folder before running cleanup.');
      return;
    }

    vscode.window.showInformationMessage('Scanning and cleaning files...');

    const exts = [
      '.js', '.ts', '.vue', '.py', '.java', '.c', '.cpp', '.cs',
      '.go', '.php', '.rb', '.swift', '.kt', '.rs', '.dart', '.sh', '.r', '.lua'
    ];
    const ignore = ['node_modules', 'vendor', 'dist'];

    const filesToClean: string[] = [];

    // Recursive directory walker
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir)) {
        const fullPath = path.join(dir, entry);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          if (!ignore.some((i) => fullPath.includes(i))) walk(fullPath);
        } else if (exts.some((ext) => fullPath.endsWith(ext))) {
          filesToClean.push(fullPath);
        }
      }
    };

    walk(workspaceFolder);

    // Match console.log, console.warn, debugger, etc.
    const regexes = [
      /\bconsole\.log\s*\([^)]*\);?/g,
      /\bconsole\.warn\s*\([^)]*\);?/g,
      /\bconsole\.error\s*\([^)]*\);?/g,
      /\bconsole\.info\s*\([^)]*\);?/g,
      /\bconsole\.debug\s*\([^)]*\);?/g,
      /\bdebugger\b\s*;?/g,
      /\bprint\s*\([^)]*\);?/g,
      /\bprintf\s*\([^)]*\);?/g,
      /\bSystem\.out\.print.*;?/g,
      /\bSystem\.err\.print.*;?/g,
    ];

    let cleanedCount = 0;

    for (const file of filesToClean) {
      try {
        const content = fs.readFileSync(file, 'utf8');
        let newContent = content;

        for (const r of regexes) {
          newContent = newContent.replace(r, '');
        }

        if (newContent !== content) {
          fs.writeFileSync(file, newContent, 'utf8');
          cleanedCount++;
        }
      } catch (err) {
        console.error(`Failed to clean ${file}:`, err);
      }
    }

    vscode.window.showInformationMessage(`Cleanup complete — ${cleanedCount} file(s) modified.`);
  });

  context.subscriptions.push(disposable);
}

export function deactivate() {}
