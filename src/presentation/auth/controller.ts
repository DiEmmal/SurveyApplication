import type { Request, Response } from "express";
import { HashService } from "../../infrastructure/services/auth/hash.service.js";
import { RegisterUserDto } from "../../domain/dtos/auth/register-user.dto.js";
import { LoginUserDto } from "../../domain/dtos/auth/login-user.dto.js";
import { JwtService } from "../../infrastructure/services/auth/jwt.service.js";
import { ENVS } from "../../config/envs.js";
import type { UserRepository } from "../../domain/repositories/users.repository.js";
import type { PublicUser } from "../../domain/entities/user/interfaces/PublicUser.js";

export class AuthController {

    constructor(
        private readonly repository: UserRepository,
        private readonly authService = new HashService(),
        private readonly jwtService = new JwtService()
    ) { }

    public login = async (req: Request, res: Response) => {
        if (!req.body) return res.status(400).json({ message: "Request body is missing" });

        const { dto, error } = LoginUserDto.create(req.body);

        if (error) return res.status(400).json({ message: error });

        const { email, password } = dto!;

        if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

        const user = await this.repository.loginUser(email);

        if (!user) return res.status(401).json({ message: "Invalid email or password" });

        if (this.authService.comparePassword(password, user.passwordHash)) {
            const token = this.jwtService.generateJWT({ email: user.email }, ENVS.JWT_SECRET, 10 * 60 * 60);

            return res.status(200).json({ message: `User logged in successfully, hello again ${user.name}`, token, user });
        } else {
            return res.status(401).json({ message: "Invalid email or password" });
        }

    }

    public register = async (req: Request, res: Response) => {
        if (!req.body) return res.status(400).json({ message: "Request body is missing" });

        const { dto, error } = RegisterUserDto.create(req.body);

        if (error) return res.status(400).json({ message: error });

        const { email, password, name } = dto!;

        if (!email || !password || !name) return res.status(400).json({ message: "Email, password, and name are required" });

        const hashedPasswordDto = RegisterUserDto.create({
            email,
            password: this.authService.hashPassword(password),
            name
        });

        if (hashedPasswordDto.error) {
            return res.status(400).json({ message: hashedPasswordDto.error });
        }

        let newUser: undefined | PublicUser;
        try {
            newUser = await this.repository.createUser(hashedPasswordDto.dto!);
        } catch (error) {
            if (error instanceof Error && error.message === "User already exists") {
                return res.status(400).json({ message: error.message });
            }

            throw error;
        }

        const token = this.jwtService.generateJWT({ email }, ENVS.JWT_SECRET, 10 * 60 * 60);

        res.json({ message: `User registered successfully, welcome ${newUser.name}`, token, user: newUser });
    }

}