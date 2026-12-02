import { CurrentUser, type HubUser } from "@jesusbenagal-hub/nest-auth";
import { Controller, Get } from "@nestjs/common";

import { type SignedInUser, UsersService } from "./users.service.js";

/**
 * Who is signed in. The hub calls it when it loads: its JavaScript can't read
 * the httpOnly cookies, so it asks. Fresh from the database, with the photo.
 * Not @Public(), so NestAuthModule's guard requires an access token.
 */
@Controller("me")
export class MeController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getMe(@CurrentUser() user: HubUser): Promise<SignedInUser> {
    return this.usersService.getSignedInUser(user.id);
  }
}
