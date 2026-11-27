import type { Request, Response } from "express";
import { HashService } from "../../infrastructure/services/auth/hash.service.js";
import { UserEntity } from "../../domain/entities/user.entity.js";
import { RegisterUserDto } from "../../domain/dtos/auth/register-user.dto.js";
import { LoginUserDto } from "../../domain/dtos/auth/login-user.dto.js";
import { UserModel } from "../../infrastructure/data/mongo/models/users.model.js";
import { JwtService } from "../../infrastructure/services/auth/jwt.service.js";
import { ENVS } from "../../config/envs.js";

export class AuthController {

    constructor(
        private readonly authService = new HashService(),
        private readonly jwtService = new JwtService()
    ) { }

    public login = async (req: Request, res: Response) => {
        if (!req.body) return res.status(400).json({ message: "Request body is missing" });

        const { dto, error } = LoginUserDto.create(req.body);

        if (error) return res.status(400).json({ message: error });

        const { email, password } = dto!;

        if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

        const user = await UserModel.findOne({ email });

        if (!user) return res.status(401).json({ message: "Invalid email or password" });

        if (this.authService.comparePassword(password, user.passwordHash)) {
            const token = this.jwtService.generateJWT({ email: user.email }, ENVS.JWT_SECRET, 10 * 60 * 60);

            return res.status(200).json({ message: `User logged in successfully, hello again ${user.name}`, token });
        } else {
            return res.status(401).json({ message: "Invalid email or password" });
        }

    }

    public register = async (req: Request, res: Response) => {
        if (!req.body) return res.status(400).json({ message: "Request body is missing" });

        let { dto, error } = RegisterUserDto.create(req.body);

        if (error) return res.status(400).json({ message: error });

        const { email, password, name } = dto!;

        if (!email || !password || !name) return res.status(400).json({ message: "Email, password, and name are required" });

        const user = await UserModel.findOne({ email });

        if (user) return res.status(400).json({ message: "User already exists" });

        const newUser = new UserEntity({ email, password: this.authService.hashPassword(password), name });
        await UserModel.create(newUser);

        const token = this.jwtService.generateJWT({ email: newUser.email }, ENVS.JWT_SECRET, 10 * 60 * 60);

        res.json({ message: `User registered successfully, welcome ${newUser.name}`, token });
    }

}