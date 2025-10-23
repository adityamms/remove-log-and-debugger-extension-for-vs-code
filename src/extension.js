"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function activate(context) {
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
        const filesToClean = [];
        // Recursive directory walker
        const walk = (dir) => {
            for (const entry of fs.readdirSync(dir)) {
                const fullPath = path.join(dir, entry);
                const stat = fs.statSync(fullPath);
                if (stat.isDirectory()) {
                    if (!ignore.some((i) => fullPath.includes(i)))
                        walk(fullPath);
                }
                else if (exts.some((ext) => fullPath.endsWith(ext))) {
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
            }
            catch (err) {
                console.error(`Failed to clean ${file}:`, err);
            }
        }
        vscode.window.showInformationMessage(`Cleanup complete — ${cleanedCount} file(s) modified.`);
    });
    context.subscriptions.push(disposable);
}
function deactivate() { }
//# sourceMappingURL=extension.js.map