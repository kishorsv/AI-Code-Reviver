import { useState, useEffect, useRef, useCallback } from "react";

export interface Collaborator {
  id: string;
  name: string;
  initials: string;
  color: string;
  projectId: string;
  activeFile: string;
  view: string;
  joinedAt: string;
  lastActiveAt: string;
}

export type PresenceConnectionState = "connecting" | "connected" | "reconnecting";

const DEFAULT_NAMES = [
  "Alex Rivers",
  "Maya Chen",
  "Devon Patel",
  "Sora Takahashi",
  "Liam O'Connor",
  "Nadia Kovacs",
];

function getOrCreateSessionIdentity(): { userId: string; defaultName: string } {
  if (typeof window === "undefined") {
    return { userId: "ssr-user", defaultName: "Engineer" };
  }

  let userId = sessionStorage.getItem("acr_session_user_id");
  if (!userId) {
    userId = `usr_${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem("acr_session_user_id", userId);
  }

  let storedName = sessionStorage.getItem("acr_session_user_name");
  if (!storedName) {
    const hash = Array.from(userId).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    storedName = DEFAULT_NAMES[hash % DEFAULT_NAMES.length];
    sessionStorage.setItem("acr_session_user_name", storedName);
  }

  return { userId, defaultName: storedName };
}

interface UseCollaboratorsParams {
  projectId: string;
  activeFile: string;
  currentView: string;
}

export function useCollaborators({
  projectId,
  activeFile,
  currentView,
}: UseCollaboratorsParams) {
  const identityRef = useRef(getOrCreateSessionIdentity());
  const [currentUserName, setCurrentUserName] = useState<string>(
    identityRef.current.defaultName
  );
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [connectionState, setConnectionState] =
    useState<PresenceConnectionState>("connecting");

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const pingTimerRef = useRef<number | null>(null);
  const latestStateRef = useRef({
    projectId,
    activeFile,
    currentView,
    name: currentUserName,
  });

  latestStateRef.current = {
    projectId,
    activeFile,
    currentView,
    name: currentUserName,
  };

  const sendMessage = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    let attempt = 0;

    // Fetch initial presence snapshot over HTTP while WS connects
    fetch("/api/v1/presence")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.collaborators) {
          setCollaborators(data.collaborators);
        }
      })
      .catch(() => {
        // WebSocket will populate state on connect
      });

    const connect = () => {
      if (!isMounted) return;

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws/presence`;

      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isMounted) return;
          attempt = 0;
          setConnectionState("connected");

          const { projectId: pId, activeFile: file, currentView: view, name } =
            latestStateRef.current;
          ws.send(
            JSON.stringify({
              type: "presence:join",
              userId: identityRef.current.userId,
              name,
              projectId: pId,
              activeFile: file,
              view,
            })
          );

          if (pingTimerRef.current) window.clearInterval(pingTimerRef.current);
          pingTimerRef.current = window.setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: "presence:ping" }));
            }
          }, 25000);
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === "presence:state" && Array.isArray(msg.collaborators)) {
              // Idempotent authoritative replacement from server
              setCollaborators(msg.collaborators);
            }
          } catch {
            // Ignore malformed messages
          }
        };

        ws.onclose = () => {
          if (!isMounted) return;
          if (pingTimerRef.current) {
            window.clearInterval(pingTimerRef.current);
            pingTimerRef.current = null;
          }
          setConnectionState("reconnecting");
          const delay = Math.min(8000, 1000 * Math.pow(2, attempt));
          attempt++;
          reconnectTimerRef.current = window.setTimeout(connect, delay);
        };

        ws.onerror = () => {
          ws.close();
        };
      } catch {
        setConnectionState("reconnecting");
      }
    };

    connect();

    return () => {
      isMounted = false;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (pingTimerRef.current) window.clearInterval(pingTimerRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, []);

  // Sync location updates (project, file, view) to server whenever they change
  useEffect(() => {
    sendMessage({
      type: "presence:update",
      userId: identityRef.current.userId,
      name: currentUserName,
      projectId,
      activeFile,
      view: currentView,
    });
  }, [projectId, activeFile, currentView, currentUserName, sendMessage]);

  const updateDisplayName = useCallback(
    (nextName: string) => {
      const cleaned = nextName.trim();
      if (!cleaned) return;
      setCurrentUserName(cleaned);
      sessionStorage.setItem("acr_session_user_name", cleaned);
      sendMessage({
        type: "presence:update",
        userId: identityRef.current.userId,
        name: cleaned,
        projectId: latestStateRef.current.projectId,
        activeFile: latestStateRef.current.activeFile,
        view: latestStateRef.current.currentView,
      });
    },
    [sendMessage]
  );

  const getProjectCollaborators = useCallback(
    (targetProjectId: string) =>
      collaborators.filter((c) => c.projectId === targetProjectId),
    [collaborators]
  );

  return {
    collaborators,
    currentUserId: identityRef.current.userId,
    currentUserName,
    connectionState,
    updateDisplayName,
    getProjectCollaborators,
  };
}
