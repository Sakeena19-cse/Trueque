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
const LOGIN_URL = `${BASE}/api/auth/token/`;
const MENTOR_URL = `${BASE}/api/mentor/code-mentor/`;
async function post(url, body, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token)
        headers.Authorization = `Bearer ${token}`;
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, data };
}
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function formatResult(data) {
    return Object.entries(data)
        .map(([key, value]) => {
        const title = key.replace(/_/g, ' ').toUpperCase();
        const body = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
        return `<h3>${escapeHtml(title)}</h3><pre style="white-space:pre-wrap">${escapeHtml(body)}</pre>`;
    })
        .join('');
}
async function login(context) {
    const username = await vscode.window.showInputBox({ prompt: 'Trueque username', ignoreFocusOut: true });
    if (!username)
        return;
    const password = await vscode.window.showInputBox({ prompt: 'Password', password: true, ignoreFocusOut: true });
    if (!password)
        return;
    try {
        const { ok, status, data } = await post(LOGIN_URL, { username, password });
        if (!ok) {
            vscode.window.showErrorMessage(`Login failed (${status})`);
            return;
        }
        await context.secrets.store('truequeToken', data.access);
        vscode.window.showInformationMessage('Trueque login success');
    }
    catch {
        vscode.window.showErrorMessage('Backend connect aagala. Django server run aagudha?');
    }
}
async function explain(context) {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showWarningMessage('Code file open pannu');
        return;
    }
    const token = await context.secrets.get('truequeToken');
    if (!token) {
        vscode.window.showWarningMessage('First "Trueque: Login" run pannu');
        return;
    }
    const code = editor.document.getText(editor.selection) || editor.document.getText();
    const errorMessage = await vscode.window.showInputBox({ prompt: 'Error message paste pannu', ignoreFocusOut: true });
    if (!errorMessage)
        return;
    const panel = vscode.window.createWebviewPanel('truequeMentor', 'Code Mentor', vscode.ViewColumn.Beside, {});
    const show = (html) => {
        panel.webview.html = `<body><h2>Code Mentor</h2>${html}</body>`;
    };
    show('<p>Analyzing...</p>');
    try {
        const { status, ok, data } = await post(MENTOR_URL, { code, error_message: errorMessage }, token);
        if (status === 401) {
            await context.secrets.delete('truequeToken');
            show('<p>Session expired. Marubadiyum login pannu.</p>');
            return;
        }
        if (!ok) {
            show(`<p>Request failed (${status}): ${escapeHtml(data.error || data.detail || '')}</p>`);
            return;
        }
        show(formatResult(data));
    }
    catch {
        show('<p>Backend connect aagala.</p>');
    }
}
function activate(context) {
    context.subscriptions.push(vscode.commands.registerCommand('trueque.login', () => login(context)), vscode.commands.registerCommand('trueque.explain', () => explain(context)));
}
function deactivate() { }
//# sourceMappingURL=extension.js.map