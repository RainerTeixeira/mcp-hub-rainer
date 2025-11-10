export class HealthStatusEntity {
  constructor(
    public status: 'up' | 'down',
    public timestamp: string,
    public database: 'connected' | 'disconnected',
  ) {}
}
