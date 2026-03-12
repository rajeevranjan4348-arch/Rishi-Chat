import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useChatStream(conversationId: number) {
  const queryClient = useQueryClient();
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [pendingUserMessage, setPendingUserMessage] = useState<string | null>(null);

  const sendMessage = async (content: string, mode: string) => {
    // Show user message immediately (optimistic)
    setPendingUserMessage(content);
    setIsStreaming(true);
    setStreamingMessage("");

    try {
      const url = buildUrl(api.messages.create.path, { id: conversationId });
      const payload = api.messages.create.input.parse({ content, mode });

      const res = await fetch(url, {
        method: api.messages.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to send message");

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setStreamingMessage((prev) => prev + data.content);
              }
            } catch (e) {
              // Ignore partial JSON parse errors
            }
          }
        }
      }
    } catch (err) {
      console.error("[SSE Error]", err);
    } finally {
      setIsStreaming(false);
      setStreamingMessage("");
      setPendingUserMessage(null);
      // Invalidate to fetch both the user and assistant messages from DB
      queryClient.invalidateQueries({
        queryKey: [api.conversations.get.path, conversationId],
      });
    }
  };

  return { sendMessage, streamingMessage, isStreaming, pendingUserMessage };
}
