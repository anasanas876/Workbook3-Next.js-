"use client";
import styles from "./Dashboard.module.css";
import CreateWorkspace from "@/components/CreateWorkspace";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [token, setToken] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(false);

  // defined at component level so the JSX can use it too
  const fetchWorkspaces = useCallback(
    async (access) => {
      setLoading(true);

      try {
        const response = await fetch(
          "https://workbook2-module2-3.onrender.com/showworkspaces/",
          {
            method: "GET",
            headers: { Authorization: `Bearer ${access}` },
          }
        );

        const data = await response.json();

        if (response.ok) {
          setWorkspaces(data.data || []);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const access = localStorage.getItem("access");
    const name = localStorage.getItem("username");

    if (!access) {
      router.push("/Login");
      return;
    }

    setToken(access);
    setUsername(name || "");
    fetchWorkspaces(access);
  }, [router, fetchWorkspaces]);

  function handleWorkspaceClick(id) {
    router.push(`/Workspace/${id}`);
  }

  return (
  <div className={styles.page}>
    {/* ---------- Header: greeting + create workspace ---------- */}
    <header className={styles.header}>
      <div>
        <p className={styles.welcome}>Welcome back,</p>
        <h1 className={styles.username}>{username}</h1>
      </div>

      <div className={styles.createBox}>
        <CreateWorkspace
          token={token}
          onWorkspaceCreated={() => fetchWorkspaces(token)}
        />
      </div>
    </header>

    {/* ---------- Workspaces ---------- */}
    <section>
      <h2 className={styles.sectionTitle}>My Workspaces</h2>

      {loading && <p className={styles.status}>Loading workspaces...</p>}

      {!loading && workspaces.length === 0 && (
        <p className={styles.empty}>No workspaces available.</p>
      )}

      <div className={styles.grid}>
        {workspaces.map((workspace, index) => (
          <div
            key={workspace.id}
            onClick={() => handleWorkspaceClick(workspace.id)}
            className={`${styles.card} ${styles[`color${index % 5}`]}`}
          >
            <h3 className={styles.cardName}>
              {workspace.title || workspace.name}
            </h3>
            <span className={styles.cardHint}>Open workspace</span>
          </div>
        ))}
      </div>
    </section>
  </div>
);}