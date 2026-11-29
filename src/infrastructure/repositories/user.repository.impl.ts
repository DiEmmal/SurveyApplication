import type { UserDatasource } from "../../domain/datasources/users.datasource.js";
import type { RegisterUserDto } from "../../domain/dtos/auth/register-user.dto.js";
import type { PublicUser } from "../../domain/entities/user/interfaces/PublicUser.js";
import type { UserCredentials } from "../../domain/entities/user/interfaces/UserCredentials.js";
import type { UserRepository } from "../../domain/repositories/users.repository.js";

export class UserRepositoryImpl implements UserRepository {

    constructor(
        private readonly datasource: UserDatasource,
    ){}

    searchUserByName(query: string): Promise<PublicUser[]> {
        return this.datasource.searchUserByName(query);
    }
    createUser(dto: RegisterUserDto): Promise<PublicUser> {
        return this.datasource.createUser(dto);
    }
    loginUser(userEmail: string): Promise<UserCredentials | null> {
        return this.datasource.loginUser(userEmail);
    }



}