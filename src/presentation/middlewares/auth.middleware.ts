import { JwtAdapter } from "../../config/jwt.adapter.js";
import { UserModel } from "../../infrastructure/data/mongo/models/users.model.js";

export class AuthMiddleware {

    jwtSecret: string;

    constructor(jwtSecret: string) {
        this.jwtSecret = jwtSecret;
    }

    public async validateToken(req: any, res: any, next: any): Promise<void> {

        const authorization = req.headers['authorization'];
        if (!authorization) return res.status(401).json({ error: 'No token provided' });
        if (!authorization.startsWith('Bearer ')) return res.status(401).json({ error: 'Invalid token' });

        const token = authorization.split(' ').at(1);

        try {

            const payload = JwtAdapter.validateJWT(token, this.jwtSecret) as { email: string } | null;
            if (!payload) return res.status(401).json({ error: 'Invalid token' });

            const user = await UserModel.findOne({email: payload.email});
            if (!user) return res.status(401).json({ error: 'User not found' });

            req.body = req.body ?? {};
            req.body.user = { id: user.id, email: user.email };

            next();
            
        } catch (error) {

            return res.status(500).json({ error: 'Internal server error' });
            
        };

    }

}