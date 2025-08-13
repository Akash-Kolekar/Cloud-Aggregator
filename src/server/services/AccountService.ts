import { CloudAccount } from '../../types';

// Mock in-memory storage for connected accounts
// In a real application, this would be stored in a database
export class AccountService {
  private accounts: Map<string, CloudAccount> = new Map();
  private userAccounts: Map<string, string[]> = new Map(); // userId -> accountIds

  async createAccount(accountData: Omit<CloudAccount, 'id'>): Promise<CloudAccount> {
    const id = this.generateAccountId();
    const account: CloudAccount = {
      id,
      ...accountData
    };

    this.accounts.set(id, account);
    
    // Add to user's accounts
    const userAccountIds = this.userAccounts.get(accountData.userId) || [];
    userAccountIds.push(id);
    this.userAccounts.set(accountData.userId, userAccountIds);

    return account;
  }

  async getAccountsByUserId(userId: string): Promise<CloudAccount[]> {
    const accountIds = this.userAccounts.get(userId) || [];
    return accountIds.map(id => this.accounts.get(id)).filter(Boolean) as CloudAccount[];
  }

  async getAccountById(accountId: string): Promise<CloudAccount | null> {
    return this.accounts.get(accountId) || null;
  }

  async updateAccount(accountId: string, updateData: Partial<CloudAccount>): Promise<CloudAccount | null> {
    const account = this.accounts.get(accountId);
    if (!account) return null;

    const updatedAccount = {
      ...account,
      ...updateData,
      updatedAt: new Date()
    };

    this.accounts.set(accountId, updatedAccount);
    return updatedAccount;
  }

  async deleteAccount(accountId: string, userId: string): Promise<boolean> {
    const account = this.accounts.get(accountId);
    if (!account || account.userId !== userId) {
      return false;
    }

    this.accounts.delete(accountId);
    
    // Remove from user's accounts
    const userAccountIds = this.userAccounts.get(userId) || [];
    const updatedAccountIds = userAccountIds.filter(id => id !== accountId);
    this.userAccounts.set(userId, updatedAccountIds);

    return true;
  }

  async findAccountByProvider(userId: string, providerType: string): Promise<CloudAccount | null> {
    const userAccounts = await this.getAccountsByUserId(userId);
    return userAccounts.find(account => account.providerType === providerType) || null;
  }

  private generateAccountId(): string {
    return 'acc_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
}
