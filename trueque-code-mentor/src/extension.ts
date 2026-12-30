import * as vscode from 'vscode';

const BASE = 'http://127.0.0.1:8000';

async function post(path: string, body: object, token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, { method: 'POST', headers, body: JSON.stringify(body) });
  const data: any = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Handles the "Connect VS Code" link from the website
async function connect(context: vscode.ExtensionContext, uri: vscode.Uri) {
  const code = new URLSearchParams(uri.query).get('code');
  if (uri.path !== '/auth' || !code) return;

  try {
    const { ok, data } = await post('/api/auth/vscode/exchange/', { code });
    if (!ok) {
      vscode.window.showErrorMessage('Link expired. Click "Connect VS Code" again.');
      return;
    }
    const choice = await vscode.window.showInformationMessage(
      `Connect VS Code to Trueque account "${data.username}"?`, { modal: true }, 'Connect'
    );
    if (choice !== 'Connect') return;
    await context.secrets.store('access', data.access);
    await context.secrets.store('refresh', data.refresh);
    vscode.window.showInformationMessage('Trueque connected');
  } catch {
    vscode.window.showErrorMessage('Cannot reach the Trueque server.');
  }
}

// Calls the mentor API and renews the token if it has expired
async function askMentor(context: vscode.ExtensionContext, body: object) {
  const url = '/api/mentor/code-mentor/';
  const result = await post(url, body, await context.secrets.get('access'));
  if (result.status !== 401) return result;

  const refresh = await context.secrets.get('refresh');
  const renewed = await post('/api/auth/token/refresh/', { refresh });
  if (!renewed.ok) return result;
  await context.secrets.store('access', renewed.data.access);
  if (renewed.data.refresh) await context.secrets.store('refresh', renewed.data.refresh);
  return post(url, body, renewed.data.access);
}

async function explain(context: vscode.ExtensionContext) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return;
  if (!(await context.secrets.get('access'))) {
    vscode.window.showWarningMessage('Click "Connect VS Code" on the Trueque website first.');
    return;
  }

  const code = editor.document.getText(editor.selection) || editor.document.getText();
  const errorMessage = await vscode.window.showInputBox({ prompt: 'Paste the error message', ignoreFocusOut: true });
  if (!errorMessage) return;

  const panel = vscode.window.createWebviewPanel('truequeMentor', 'Code Mentor', vscode.ViewColumn.Beside, {});
  const show = (html: string) => { panel.webview.html = `<body><h2>Code Mentor</h2>${html}</body>`; };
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
  } catch {
    show('<p>Cannot reach the Trueque server.</p>');
  }
}

export function activate(context: vscode.ExtensionContext) {
  context.subscriptions.push(
    vscode.window.registerUriHandler({ handleUri: (uri) => connect(context, uri) }),
    vscode.commands.registerCommand('trueque.explain', () => explain(context))
  );
}

export function deactivate() {}