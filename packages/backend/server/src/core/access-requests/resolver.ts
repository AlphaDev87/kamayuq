import {
  Args,
  Field,
  ID,
  InputType,
  Mutation,
  ObjectType,
  Query,
  Resolver,
} from '@nestjs/graphql';

import { Throttle, UseNamedGuard } from '../../base';
import { Public } from '../auth';
import { CurrentUser } from '../auth/session';
import { AccessRequestService } from './service';

// Kamayuq (#35): solicitudes de acceso con aprobación.

@ObjectType()
class AccessRequestWorkspaceType {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;
}

@ObjectType()
class AccessRequestType {
  @Field(() => ID)
  id!: string;

  @Field()
  workspaceId!: string;

  @Field()
  workspaceName!: string;

  @Field()
  email!: string;

  @Field()
  name!: string;

  @Field(() => String, { nullable: true })
  reason!: string | null;

  @Field({ description: 'pending, approved, completed or declined' })
  status!: string;

  @Field()
  createdAt!: Date;

  @Field(() => Date, { nullable: true })
  decidedAt!: Date | null;
}

@InputType()
class RequestAccessInput {
  @Field()
  workspaceId!: string;

  @Field()
  email!: string;

  @Field()
  name!: string;

  @Field(() => String, { nullable: true })
  reason?: string | null;
}

@Resolver()
export class AccessRequestResolver {
  constructor(private readonly service: AccessRequestService) {}

  @Public()
  @Query(() => [AccessRequestWorkspaceType], {
    description: 'Workspaces that accept access requests',
  })
  async accessRequestWorkspaces() {
    return await this.service.openWorkspaces();
  }

  @Public()
  @Throttle('strict')
  @UseNamedGuard('captcha')
  @Mutation(() => Boolean, {
    description:
      'Ask for access to a workspace. Always answers the same, so it does not reveal who has an account.',
  })
  async requestAccess(
    @Args({ name: 'input', type: () => RequestAccessInput })
    input: RequestAccessInput
  ) {
    await this.service.submit(input);
    return true;
  }

  @Query(() => [AccessRequestType], {
    description:
      'Access requests of a workspace (owners and admins), or of every workspace (server admins)',
  })
  async accessRequests(
    @CurrentUser() user: CurrentUser,
    @Args('workspaceId', { type: () => String, nullable: true })
    workspaceId?: string | null,
    @Args('status', { type: () => [String], nullable: true })
    status?: string[] | null
  ) {
    const requests = await this.service.list(user.id, {
      workspaceId,
      status: status as any,
    });
    return requests.map(({ workspace, ...request }) => ({
      ...request,
      workspaceName: workspace.name || 'Kamayuq',
    }));
  }

  @Mutation(() => Boolean)
  async approveAccessRequest(
    @CurrentUser() user: CurrentUser,
    @Args('id') id: string
  ) {
    return await this.service.approve(user.id, id);
  }

  @Mutation(() => Boolean)
  async declineAccessRequest(
    @CurrentUser() user: CurrentUser,
    @Args('id') id: string
  ) {
    return await this.service.decline(user.id, id);
  }

  @Mutation(() => Boolean, {
    description: 'Send again the link to choose a password (a new one)',
  })
  async resendAccessRequest(
    @CurrentUser() user: CurrentUser,
    @Args('id') id: string
  ) {
    return await this.service.resend(user.id, id);
  }
}
