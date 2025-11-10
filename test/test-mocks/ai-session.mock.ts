import { Test, TestingModule } from '@nestjs/testing';
import { AiSessionService } from '../../src/modules/ai/application/services/ai-session.service';
import { AIServiceProvider } from '@prisma/client';

// Interface simplificada para os testes
interface MockAISession {
  id: string;
  name: string;
  description: string | null;
  model: string;
  provider: AIServiceProvider;
  temperature: number | null;
  maxTokens: number | null;
  systemPrompt: string | null;
  isActive: boolean;
  metadata: any;
  userId: string | null;
  workflowId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export const createMockAiSessionService = () => {
  const mockSessions: MockAISession[] = [];
  let idCounter = 1;

  return {
    create: jest.fn().mockImplementation((createSessionDto: any) => {
      if (!createSessionDto.name || !createSessionDto.model || !createSessionDto.provider) {
        throw new Error('Nome, modelo e provedor são obrigatórios');
      }

      const newSession: MockAISession = {
        id: `session-${idCounter++}`,
        name: createSessionDto.name,
        description: createSessionDto.description || null,
        model: createSessionDto.model,
        provider: createSessionDto.provider as AIServiceProvider,
        temperature: createSessionDto.temperature || 0.7,
        maxTokens: createSessionDto.maxTokens || 2048,
        systemPrompt: createSessionDto.systemPrompt || null,
        isActive: createSessionDto.isActive !== undefined ? createSessionDto.isActive : true,
        metadata: createSessionDto.metadata || {},
        userId: createSessionDto.userId || null,
        workflowId: createSessionDto.workflowId || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockSessions.push(newSession);
      return Promise.resolve(newSession);
    }),

    findAll: jest.fn().mockImplementation((provider?: string) => {
      if (provider) {
        return Promise.resolve(
          mockSessions.filter((session) => session.provider === (provider as AIServiceProvider)),
        );
      }
      return Promise.resolve(mockSessions);
    }),

    findOne: jest.fn().mockImplementation((id: string) => {
      const session = mockSessions.find((s) => s.id === id);
      if (!session) {
        throw new Error(`Sessão com ID ${id} não encontrada`);
      }
      return Promise.resolve(session);
    }),

    update: jest.fn().mockImplementation((id: string, updateSessionDto: any) => {
      const sessionIndex = mockSessions.findIndex((s) => s.id === id);
      if (sessionIndex === -1) {
        throw new Error(`Sessão com ID ${id} não encontrada`);
      }

      const updatedSession: MockAISession = {
        ...mockSessions[sessionIndex],
        ...(updateSessionDto.name && { name: updateSessionDto.name }),
        ...(updateSessionDto.description && { description: updateSessionDto.description }),
        ...(updateSessionDto.model && { model: updateSessionDto.model }),
        ...(updateSessionDto.provider && { provider: updateSessionDto.provider }),
        ...(updateSessionDto.temperature && { temperature: updateSessionDto.temperature }),
        ...(updateSessionDto.maxTokens && { maxTokens: updateSessionDto.maxTokens }),
        ...(updateSessionDto.systemPrompt && { systemPrompt: updateSessionDto.systemPrompt }),
        ...(updateSessionDto.isActive !== undefined && { isActive: updateSessionDto.isActive }),
        ...(updateSessionDto.metadata && { metadata: updateSessionDto.metadata }),
        ...(updateSessionDto.userId && { userId: updateSessionDto.userId }),
        ...(updateSessionDto.workflowId && { workflowId: updateSessionDto.workflowId }),
        updatedAt: new Date(),
      };

      mockSessions[sessionIndex] = updatedSession;
      return Promise.resolve(updatedSession);
    }),

    remove: jest.fn().mockImplementation((id: string) => {
      const sessionIndex = mockSessions.findIndex((s) => s.id === id);
      if (sessionIndex === -1) {
        throw new Error(`Sessão com ID ${id} não encontrada`);
      }

      const [deletedSession] = mockSessions.splice(sessionIndex, 1);
      return Promise.resolve(deletedSession);
    }),
  };
};

export const getAiSessionTestingModule = async () => {
  const moduleFixture = await Test.createTestingModule({
    providers: [
      {
        provide: AiSessionService,
        useValue: createMockAiSessionService(),
      },
    ],
  }).compile();

  return moduleFixture;
};
