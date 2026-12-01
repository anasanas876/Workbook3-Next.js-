"use client";

import styles from "@/components/Notes.module.css";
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
    <div>
      <div className={styles.title}>
        <h3>Welcome, {username}</h3>
      </div>

      <div className={styles.button}>
        <CreateWorkspace
          token={token}
          onWorkspaceCreated={() => fetchWorkspaces(token)}
        />
      </div>

      <div>
        <div className={styles.subtitle}>
          <h1>My Workspaces</h1>
        </div>

        {loading && <p>Loading workspaces...</p>}

        {!loading && workspaces.length === 0 && <p>No workspaces available.</p>}

        <div className={styles.workspaceList}>
          {workspaces.map((workspace, index) => (
            <div
              key={workspace.id}
              onClick={() => handleWorkspaceClick(workspace.id)}
              className={`${styles.workspaceCard} ${styles[`color${index % 5}`]}`}
            >
              <h2 className={styles.workspaceName}>
                {workspace.title || workspace.name}
              </h2>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}