import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useChatStream(conversationId: number) {
  const queryClient = useQueryClient();
  const [streamingMessage, setStreamingMessage] = useState("");
  const [streamingSources, setStreamingSources] = useState<string[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [pendingUserMessage, setPendingUserMessage] = useState<string | null>(null);

  const sendMessage = async (content: string, mode: string): Promise<string | null> => {
    setPendingUserMessage(content);
    setIsStreaming(true);
    setStreamingMessage("");
    setStreamingSources([]);

    let fullResponse = "";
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
      if (!reader) return null;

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
                fullResponse += data.content;
              }
              if (data.sources && Array.isArray(data.sources)) {
                setStreamingSources(data.sources);
              }
            } catch (e) {
              // Ignore partial JSON parse errors
            }
          }
        }
      }
      return fullResponse;
    } catch (err) {
      console.error("[SSE Error]", err);
      return null;
    } finally {
      setIsStreaming(false);
      setStreamingMessage("");
      setStreamingSources([]);
      setPendingUserMessage(null);
      queryClient.invalidateQueries({
        queryKey: [api.conversations.get.path, conversationId],
      });
    }
  };

  return { sendMessage, streamingMessage, streamingSources, isStreaming, pendingUserMessage };
}
