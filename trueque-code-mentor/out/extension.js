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
const BASE = 'http://127.0.0.1:8000';
async function post(path, body, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token)
        headers.Authorization = `Bearer ${token}`;
    const res = await fetch(BASE + path, { method: 'POST', headers, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, data };
}
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Handles the "Connect VS Code" link from the website
async function connect(context, uri) {
    const code = new URLSearchParams(uri.query).get('code');
    if (uri.path !== '/auth' || !code)
        return;
    try {
        const { ok, data } = await post('/api/auth/vscode/exchange/', { code });
        if (!ok) {
            vscode.window.showErrorMessage('Link expired. Click "Connect VS Code" again.');
            return;
        }
        const choice = await vscode.window.showInformationMessage(`Connect VS Code to Trueque account "${data.username}"?`, { modal: true }, 'Connect');
        if (choice !== 'Connect')
            return;
        await context.secrets.store('access', data.access);
        await context.secrets.store('refresh', data.refresh);
        vscode.window.showInformationMessage('Trueque connected');
    }
    catch {
        vscode.window.showErrorMessage('Cannot reach the Trueque server.');
    }
}
// Calls the mentor API and renews the token if it has expired
async function askMentor(context, body) {
    const url = '/api/mentor/code-mentor/';
    const result = await post(url, body, await context.secrets.get('access'));
    if (result.status !== 401)
        return result;
    const refresh = await context.secrets.get('refresh');
    const renewed = await post('/api/auth/token/refresh/', { refresh });
    if (!renewed.ok)
        return result;
    await context.secrets.store('access', renewed.data.access);
    if (renewed.data.refresh)
        await context.secrets.store('refresh', renewed.data.refresh);
    return post(url, body, renewed.data.access);
}
async function explain(context) {
    const editor = vscode.window.activeTextEditor;
    if (!editor)
        return;
    if (!(await context.secrets.get('access'))) {
        vscode.window.showWarningMessage('Click "Connect VS Code" on the Trueque website first.');
        return;
    }
    const code = editor.document.getText(editor.selection) || editor.document.getText();
    const errorMessage = await vscode.window.showInputBox({ prompt: 'Paste the error message', ignoreFocusOut: true });
    if (!errorMessage)
        return;
    const panel = vscode.window.createWebviewPanel('truequeMentor', 'Code Mentor', vscode.ViewColumn.Beside, {});
    const show = (html) => { panel.webview.html = `<body><h2>Code Mentor</h2>${html}</body>`; };
    show('<p>Analyzing...</p>');
    try {
        const { ok, status, data } = await askMentor(context, { code, error_message: errorMessage });
        if (!ok) {
            show(status === 401 ? '<p>Please connect again from the website.</p>' : `<p>Request failed (${status})</p>`);
            return;
        }
        show(Object.entries(data).map(([key, value]) => {
            const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
            return `<h3>${escapeHtml(key.replace(/_/g, ' '))}</h3><pre style="white-space:pre-wrap">${escapeHtml(text)}</pre>`;
        }).join(''));
    }
    catch {
        show('<p>Cannot reach the Trueque server.</p>');
    }
}
function activate(context) {
    context.subscriptions.push(vscode.window.registerUriHandler({ handleUri: (uri) => connect(context, uri) }), vscode.commands.registerCommand('trueque.explain', () => explain(context)));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map