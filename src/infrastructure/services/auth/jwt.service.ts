import { JwtAdapter } from "../../../config/jwt.adapter.js";

export class JwtService {

    constructor(
        //DI
    ) { }

    public generateJWT(payload: object, secret: string, expiresIn: number): string {
        return JwtAdapter.generateJWT(payload, secret, expiresIn);
    }

    public validateJWT(token: string, secret: string): object | null {
        return JwtAdapter.validateJWT(token, secret);
    }

}