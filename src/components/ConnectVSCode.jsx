import { apiFetch } from "../api";

export default function ConnectVSCode() {
  const connect = async () => {
    try {
      const res = await apiFetch("/auth/vscode/code/", { method: "POST" });
      const data = res && typeof res.json === "function" ? await res.json() : res;
      if (!data?.code) return alert("Please log in again.");
      window.location.href = `vscode://trueque.trueque-code-mentor/auth?code=${data.code}`;
    } catch {
      alert("Could not connect. Please try again.");
    }
  };

  return <button onClick={connect}>Connect VS Code</button>;
}