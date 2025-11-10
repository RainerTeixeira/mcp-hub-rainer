export interface UserRepositoryInterface {
  findById(id: string): Promise<any>;
  findByEmail(email: string): Promise<any>;
}
