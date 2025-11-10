/**
 * Hook customizado para chat com IA (OpenAI)
 * 
 * @module hooks/use-chat
 * @description Gerencia sessões de chat, histórico de mensagens e envio de prompts para IA
 * 
 * @example
 * ```tsx
 * function ChatPage() {
 *   const { messages, sendMessage, isLoading } = useChat();
 *   
 *   return (
 *     <div>
 *       <MessageList messages={messages} />
 *       <ChatInput onSend={sendMessage} loading={isLoading} />
 *     </div>
 *   );
 * }
 * ```
 */

'use client';

import { useState, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import type { ChatMessage, ChatRequest, ChatResponse } from '@/types/chat';

export interface UseChatReturn {
  messages: ChatMessage[];
  sendMessage: (prompt: string) => Promise<void>;
  clearMessages: () => void;
  isLoading: boolean;
  error: Error | null;
}

export function useChat(sessionId?: string): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const queryClient = useQueryClient();

  const sendMutation = useMutation({
    mutationFn: async (request: ChatRequest) => {
      const { data } = await api.post<ChatResponse>('/ai/process', request);
      return data;
    },
    onSuccess: (response, variables) => {
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: variables.prompt,
        timestamp: new Date(),
      };

      const assistantMessage: ChatMessage = {
        id: response.id,
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
    },
  });

  const sendMessage = useCallback(
    async (prompt: string) => {
      await sendMutation.mutateAsync({
        prompt,
        model: 'gpt-4',
      });
    },
    [sendMutation]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    sendMessage,
    clearMessages,
    isLoading: sendMutation.isPending,
    error: sendMutation.error,
  };
}
