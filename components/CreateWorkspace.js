"use client";

import { useState } from "react";
import styles from "./CreateWorkspace.module.css";

const API = "https://workbook2-module2-3.onrender.com";

export default function CreateWorkspace({ token, onWorkspaceCreated }) {
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || loading) return;

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const res = await fetch(`${API}/workspaces/create/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.details || data.detail || "Could not create workspace");
      }

      setTitle("");
      setSuccess(`Workspace "${data.workspace.title}" created`);
      onWorkspaceCreated?.(data.workspace); 
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className={styles.card} onSubmit={handleSubmit}>
      <h2 className={styles.heading}>Create Workspace</h2>

      <div className={styles.row}>
        <input
          className={styles.input}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Workspace name"
          maxLength={100}
        />
        <button
          type="submit"
          className={styles.button}
          disabled={loading || !token || !title.trim()}
        >
          {loading ? "Creating..." : "Create"}
        </button>
      </div>

      {error && <p className={styles.error}>{error}</p>}
      {success && <p className={styles.success}>{success}</p>}
    </form>
  );
}
