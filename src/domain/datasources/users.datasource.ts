import type { LoginUserDto } from "../dtos/auth/login-user.dto.js";
import type { RegisterUserDto } from "../dtos/auth/register-user.dto.js";
import type { PublicUser } from "../entities/user/interfaces/PublicUser.js";
import type { UserCredentials } from "../entities/user/interfaces/UserCredentials.js";
import type { UserEntity } from "../entities/user/user.entity.js";

export abstract class UserDatasource {

    abstract searchUserByName(query: string): Promise<PublicUser[]>;
    abstract createUser(dto: RegisterUserDto): Promise<PublicUser>;
    abstract loginUser(userEmail: string): Promise<UserCredentials | null>;

}