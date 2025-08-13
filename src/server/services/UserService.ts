import { User } from "../../types";

// This is a mock implementation. In a real application, you would use a database
// like PostgreSQL with an ORM like Prisma or TypeORM

interface CreateUserData {
	email: string;
	password: string;
	name: string;
	avatar?: string;
}

interface UpdateUserData {
	name?: string;
	avatar?: string;
}

export class UserService {
	private users: Map<string, User & { password: string }> = new Map();

	async create(userData: CreateUserData): Promise<User> {
		const id = this.generateId();
		const now = new Date();

		const user = {
			id,
			email: userData.email,
			name: userData.name,
			avatar: userData.avatar,
			password: userData.password,
			createdAt: now,
			updatedAt: now,
		};

		this.users.set(id, user);

		// Return user without password
		const { password, ...userWithoutPassword } = user;
		return userWithoutPassword;
	}

	async findById(id: string): Promise<(User & { password: string }) | null> {
		return this.users.get(id) || null;
	}

	async findByEmail(
		email: string
	): Promise<(User & { password: string }) | null> {
		for (const user of this.users.values()) {
			if (user.email === email) {
				return user;
			}
		}
		return null;
	}

	async update(id: string, updateData: UpdateUserData): Promise<User | null> {
		const user = this.users.get(id);
		if (!user) {
			return null;
		}

		const updatedUser = {
			...user,
			...updateData,
			updatedAt: new Date(),
		};

		this.users.set(id, updatedUser);

		// Return user without password
		const { password, ...userWithoutPassword } = updatedUser;
		return userWithoutPassword;
	}

	async delete(id: string): Promise<boolean> {
		return this.users.delete(id);
	}

	async exists(email: string): Promise<boolean> {
		for (const user of this.users.values()) {
			if (user.email === email) {
				return true;
			}
		}
		return false;
	}

	private generateId(): string {
		return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
	}
}

// In a real application, you would implement this with a proper database:
/*
import { PrismaClient } from '@prisma/client';

export class UserService {
  private prisma = new PrismaClient();

  async create(userData: CreateUserData): Promise<User> {
    return await this.prisma.user.create({
      data: userData,
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        createdAt: true,
        updatedAt: true
      }
    });
  }

  async findById(id: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        password: true,
        createdAt: true,
        updatedAt: true
      }
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        password: true,
        createdAt: true,
        updatedAt: true
      }
    });
  }

  async update(id: string, updateData: UpdateUserData): Promise<User | null> {
    return await this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        createdAt: true,
        updatedAt: true
      }
    });
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.user.delete({
        where: { id }
      });
      return true;
    } catch {
      return false;
    }
  }
}
*/
