import { Router } from "express";
import { AuthController } from "./controller.js";
import { UserDatasourceImplMongo } from "../../infrastructure/datasources/user.datasource.impl-mongo.js";
import { UserRepositoryImpl } from "../../infrastructure/repositories/user.repository.impl.js";

export class AuthRoutes {

    static get routes(): Router {

        const router = Router();

        //Initialize the datasource and repository
        const userDatasource = new UserDatasourceImplMongo();
        const userRepository = new UserRepositoryImpl(userDatasource);
        const authController = new AuthController(userRepository);

        router.post("/login", authController.login);
        router.post("/register", authController.register);

        return router;

    }

}