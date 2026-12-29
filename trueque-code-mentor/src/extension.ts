import * as vscode from 'vscode';

const BASE = 'http://127.0.0.1:8000';
const LOGIN_URL = `${BASE}/api/auth/token/`;
const MENTOR_URL = `${BASE}/api/mentor/code-mentor/`;

async function post(url: string, body: object, token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  const data: any = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function formatResult(data: any): string {
  return Object.entries(data)
    .map(([key, value]) => {
      const title = key.replace(/_/g, ' ').toUpperCase();
      const body = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
      return `<h3>${escapeHtml(title)}</h3><pre style="white-space:pre-wrap">${escapeHtml(body)}</pre>`;
    })
    .join('');
}

async function login(context: vscode.ExtensionContext) {
  const username = await vscode.window.showInputBox({ prompt: 'Trueque username', ignoreFocusOut: true });
  if (!username) return;
  const password = await vscode.window.showInputBox({ prompt: 'Password', password: true, ignoreFocusOut: true });
  if (!password) return;

  try {
    const { ok, status, data } = await post(LOGIN_URL, { username, password });
    if (!ok) {
      vscode.window.showErrorMessage(`Login failed (${status})`);
      return;
    }
    await context.secrets.store('truequeToken', data.access);
    vscode.window.showInformationMessage('Trueque login success');
  } catch {
    vscode.window.showErrorMessage('Backend connect aagala. Django server run aagudha?');
  }
}

async function explain(context: vscode.ExtensionContext) {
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
  if (!errorMessage) return;

  const panel = vscode.window.createWebviewPanel(
    'truequeMentor', 'Code Mentor', vscode.ViewColumn.Beside, {}
  );
  const show = (html: string) => {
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
  } catch {
    show('<p>Backend connect aagala.</p>');
  }
}

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.commands.registerCommand('trueque.login', () => login(context)),
    vscode.commands.registerCommand('trueque.explain', () => explain(context))
  );
}

export function deactivate() {}