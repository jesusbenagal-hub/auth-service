import { NestAuthModule } from "@jesusbenagal-hub/nest-auth";
import { Module, StandardSchemaValidationPipe } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_PIPE } from "@nestjs/core";

import { AuthModule } from "./auth/auth.module.js";
import { envSchema } from "./config/env.js";
import { HealthController } from "./health/health.controller.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { TOKEN_ISSUER } from "./tokens/access-token.service.js";
import { SigningKeyService } from "./tokens/signing-key.service.js";
import { TokensModule } from "./tokens/tokens.module.js";
import { UsersModule } from "./users/users.module.js";

@Module({
  imports: [
    // Reads .env (if there is one) and process.env, validated by envSchema.
    ConfigModule.forRoot({ isGlobal: true, validationSchema: envSchema }),
    PrismaModule,
    // Every route needs an access token unless it is @Public(). We verify our
    // own tokens with the key set in memory, so we never ask ourselves for
    // the JWKS. No appId: auth-service belongs to no app.
    NestAuthModule.forRootAsync({
      imports: [TokensModule],
      inject: [SigningKeyService],
      useFactory: (signingKeyService: SigningKeyService) => ({
        issuer: TOKEN_ISSUER,
        jwks: signingKeyService.getJwks(),
      }),
    }),
    TokensModule,
    UsersModule,
    AuthModule,
  ],
  controllers: [HealthController],
  providers: [
    // Validates every @Body/@Query/@Param that declares a `schema` (400 if not).
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
  ],
})
export class AppModule {}
