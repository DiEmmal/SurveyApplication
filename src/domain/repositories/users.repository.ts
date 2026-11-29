import type { RegisterUserDto } from "../dtos/auth/register-user.dto.js";
import type { PublicUser } from "../entities/user/interfaces/PublicUser.js";
import type { UserCredentials } from "../entities/user/interfaces/UserCredentials.js";

export abstract class UserRepository {

    abstract searchUserByName(query: string): Promise<PublicUser[]>;
    abstract createUser(dto: RegisterUserDto): Promise<PublicUser>;
    abstract loginUser(userEmail: string): Promise<UserCredentials | null>;

}