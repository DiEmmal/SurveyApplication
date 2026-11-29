import type { UserDatasource } from "../../domain/datasources/users.datasource.js";
import type { RegisterUserDto } from "../../domain/dtos/auth/register-user.dto.js";
import type { PublicUser } from "../../domain/entities/user/interfaces/PublicUser.js";
import type { UserCredentials } from "../../domain/entities/user/interfaces/UserCredentials.js";
import { UserEntity } from "../../domain/entities/user/user.entity.js";
import { UserModel } from "../data/mongo/models/users.model.js";

export class UserDatasourceImplMongo implements UserDatasource {

    async searchUserByName(query: string): Promise<PublicUser[]> {

        try {

            const users = await UserModel.find({ name: query }).limit(20);

            if (!users) {
                return [];
            }

            return users.map(user => ({ name: user.name, id: user.id }));

        } catch (error) {
            throw new Error('Error searching user by name');
        }

    }
    
    async createUser(dto: RegisterUserDto): Promise<PublicUser> {

        try {

            const newUser = new UserEntity(dto);

            const userExists = await this.findUserByEmail(newUser.email);

            if (userExists) {
                throw new Error('User already exists');
            }

            await UserModel.create(newUser);

            return { name: newUser.name, id: newUser.id };

        } catch (error) {

            if(error instanceof Error) {
                throw error;
            } else {
                throw new Error('Error creating user');
            }

        }

    }

    private async findUserByEmail(email: string): Promise<UserEntity | null> {

        try {

            const user = await UserModel.findOne({ email });

            if (!user) return null;

            return UserEntity.fromObject(user);

        } catch (error) {

            if(error instanceof Error) {
                throw error;
            } else {
                throw new Error('Error finding user by email');
            }

        }

    }

    async loginUser(userEmail: string): Promise<UserCredentials | null> {

        try {

            const user = await this.findUserByEmail(userEmail);

            if (!user) return null;

            return {
                id: user.id,
                email: user.email,
                name: user.name,
                passwordHash: user.passwordHash
            };

        } catch (error) {

            if(error instanceof Error) {
                throw error;
            } else {
                throw new Error('Error logging in user');
            }

        }

    }

}