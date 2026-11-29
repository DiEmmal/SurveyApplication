import { UUIDAdapter } from "../../../config/uuid.adapter.js";
import type { RegisterUserDto } from "../../dtos/auth/register-user.dto.js";

export class UserEntity {

    email: string;
    passwordHash: string;
    name: string;
    id: string;

    constructor(user: RegisterUserDto) {
        this.email = user.email;
        this.passwordHash = user.password;
        this.name = user.name;
        this.id = UUIDAdapter.generateUUID();
    }

    static fromObject(obj: any): UserEntity {
        const user = new UserEntity({
            email: obj.email,
            password: obj.password,
            name: obj.name
        });
        user.id = obj.id;
        return user;
    }

}