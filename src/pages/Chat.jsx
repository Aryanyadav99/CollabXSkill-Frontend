import { useEffect, useMemo, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { Navigate, useLocation, useParams } from "react-router-dom";
import { ArrowRight, MessageCircleMore } from "lucide-react";

import api from "../api/axios";
import { getProfileByUserId } from "../api/userProfile";
import { STOMP_SOCKJS_URL } from "../config";
import { useAuth } from "../context/AuthContext";
import { normalizeToArray } from "../utils/normalizeList";

const Chat = () => {

  // ROUTE PARAM IS PROFILE ID
  const { userId: routeProfileId } = useParams();

  const location = useLocation();

  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [chatError, setChatError] = useState("");

  const [currentProfileId, setCurrentProfileId] = useState("");
  const [peerProfileId, setPeerProfileId] = useState("");

  const clientRef = useRef(null);

  const currentUserId =
      user?.userId || user?.id || null;

  const peerDisplayName =
      location.state?.peerName ||
      location.state?.peerProfile?.name ||
      "Conversation";

  const canChat =
      Boolean(currentUserId && peerProfileId);

  // =========================
  // CURRENT USER PROFILE ID
  // =========================

  useEffect(() => {

    let cancelled = false;

    const loadCurrentProfile = async () => {

      if (!currentUserId) return;

      try {

        const profile =
            await getProfileByUserId(currentUserId);

        if (!cancelled) {

          const profileId =
              profile?.id ||
              profile?.profileId ||
              "";

          setCurrentProfileId(
              String(profileId)
          );
        }

      } catch (e) {

        console.error(
            "Current profile fetch error:",
            e
        );
      }
    };

    loadCurrentProfile();

    return () => {
      cancelled = true;
    };

  }, [currentUserId]);

  // =========================
  // PEER PROFILE ID
  // =========================

  useEffect(() => {

    if (routeProfileId) {

      setPeerProfileId(
          String(routeProfileId)
      );
    }

  }, [routeProfileId]);

  // =========================
  // LOAD HISTORY
  // =========================

  useEffect(() => {

    const loadHistory = async () => {

      if (
          !currentUserId ||
          !peerProfileId
      ) {
        return;
      }

      try {

        const response =
            await api.get(
                "/api/chat/history",
                {
                  params: {
                    user1: currentUserId,
                    user2: peerProfileId,
                    page: 0,
                    size: 20,
                  },
                }
            );

        setMessages(
            normalizeToArray(response.data)
        );

      } catch (e) {

        console.error(
            "History fetch error:",
            e
        );
      }
    };

    loadHistory();

  }, [currentUserId, peerProfileId]);

  // =========================
  // WEBSOCKET
  // =========================

  useEffect(() => {

    if (!currentProfileId) return;

    const socket =
        new SockJS(STOMP_SOCKJS_URL);

    const stompClient = new Client({

      webSocketFactory: () => socket,

      reconnectDelay: 5000,

      debug: (str) => {
        console.log("STOMP:", str);
      },

      onConnect: () => {

        console.log(
            "Subscribed to:",
            `/topic/${currentProfileId}`
        );

        setIsConnected(true);

        stompClient.subscribe(
            `/topic/${currentProfileId}`,
            (message) => {

              try {

                const incoming =
                    JSON.parse(message.body);

                console.log(
                    "Incoming message:",
                    incoming
                );

                setMessages((prev) => [
                  ...prev,
                  incoming,
                ]);

              } catch (e) {

                console.error(
                    "Message parse error:",
                    e
                );
              }
            }
        );
      },

      onDisconnect: () => {

        setIsConnected(false);
      },

      onStompError: (frame) => {

        console.error(
            "STOMP ERROR:",
            frame
        );

        setIsConnected(false);
      },
    });

    clientRef.current = stompClient;

    stompClient.activate();

    return () => {

      setIsConnected(false);

      if (clientRef.current) {

        try {

          clientRef.current.deactivate();

        } catch (e) {

          console.error(
              "Socket cleanup error:",
              e
          );
        }
      }

      clientRef.current = null;
    };

  }, [currentProfileId]);

  // =========================
  // SEND MESSAGE
  // =========================

  const sendMessage = (e) => {

    e.preventDefault();

    if (!text.trim()) return;

    if (!peerProfileId) {

      setChatError(
          "Receiver profile id missing"
      );

      return;
    }

    if (
        !clientRef.current ||
        !clientRef.current.connected
    ) {

      setChatError(
          "Socket not connected"
      );

      return;
    }

    const payload = {

      senderId: currentUserId,

      // IMPORTANT:
      // BACKEND EXPECTS PROFILE ID
      receiverId: peerProfileId,

      content: text,
    };

    console.log(
        "Sending payload:",
        payload
    );

    try {

      clientRef.current.publish({

        destination: "/app/send",

        body: JSON.stringify(payload),
      });

      // optimistic UI update
      setMessages((prev) => [
        ...prev,
        payload,
      ]);

      setText("");
      setChatError("");

    } catch (e) {

      console.error(
          "Send error:",
          e
      );

      setChatError(
          "Failed to send message"
      );
    }
  };

  if (!routeProfileId) {

    return (
        <Navigate
            to="/matches"
            replace
        />
    );
  }

  return (

      <div className="mx-auto flex h-[calc(100vh-88px)] max-w-5xl flex-col px-4 py-6 md:px-6">

        {/* HEADER */}

        <div className="mb-4 flex items-center justify-between rounded-[2rem] border border-slate-200 bg-white/85 px-5 py-4 shadow">

          <div>

            <div className="inline-flex items-center gap-2 rounded-full border border-violet-100 bg-violet-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-violet-600">

              <MessageCircleMore className="h-4 w-4" />

              Chat

            </div>

            <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-900">

              {peerDisplayName}

            </h1>

            <p className="mt-1 text-sm text-slate-500">

              Receiver Profile:
              {" "}
              {peerProfileId}

            </p>

          </div>

          <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isConnected
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
              }`}
          >

          {isConnected
              ? "Connected"
              : "Connecting..."}

        </span>
        </div>

        {/* ERROR */}

        {chatError && (

            <p className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">

              {chatError}

            </p>
        )}

        {/* MESSAGES */}

        <div className="flex-1 space-y-3 overflow-y-auto rounded-[2rem] border border-slate-200 bg-white/85 p-4 shadow">

          {messages.map((msg, index) => {

            const mine =
                String(msg.senderId) ===
                String(currentUserId);

            return (

                <div
                    key={index}
                    className={`flex ${
                        mine
                            ? "justify-end"
                            : "justify-start"
                    }`}
                >

                  <div
                      className={`max-w-[78%] rounded-[1.5rem] px-4 py-3 text-sm leading-6 ${
                          mine
                              ? "bg-[#5b21b6] text-white"
                              : "border border-[#e9e5fb] bg-[#faf7ff] text-slate-900"
                      }`}
                  >

                    {msg.content}

                  </div>

                </div>
            );
          })}
        </div>

        {/* INPUT */}

        <form
            onSubmit={sendMessage}
            className="mt-4 flex gap-3 rounded-[2rem] border border-slate-200 bg-white/85 p-3 shadow"
        >

          <input
              className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-5 py-3 outline-none"
              placeholder="Type message..."
              value={text}
              onChange={(e) =>
                  setText(e.target.value)
              }
          />

          <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-[#6d28d9] px-5 py-3 font-semibold text-white"
          >

            Send

            <ArrowRight className="h-4 w-4" />

          </button>

        </form>
      </div>
  );
};

export default Chat;