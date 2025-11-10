export interface HealthRepositoryInterface {
  checkDatabase(): Promise<boolean>;
}
