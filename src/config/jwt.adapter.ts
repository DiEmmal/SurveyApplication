import jwt from "jsonwebtoken";

export class JwtAdapter {

    public static generateJWT(payload: object, secret: string, expiresIn: number): string {
        return jwt.sign(payload, secret, { expiresIn });
    }

    public static validateJWT(token: string, secret: string): object | null {
        try {

            const decoded = jwt.verify(token, secret);

            return decoded as object;

        } catch (error) {
            return null;
        }
    }

}