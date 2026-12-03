import { Models } from '../../models';

// kamayuq: usuarios de prueba. Ya no se les asigna plan: todo es Team
// (límites en core/quota/limits.ts).
export async function createDevUsers(models: Models) {
  const devUsers = [
    { email: 'dev@affine.pro', name: 'Dev User', password: 'dev' },
    { email: 'pro@affine.pro', name: 'Pro User', password: 'pro' },
    { email: 'team@affine.pro', name: 'Team User', password: 'team' },
  ];

  for (const { email, name, password } of devUsers) {
    try {
      let devUser = await models.user.getUserByEmail(email);
      if (!devUser) {
        devUser = await models.user.create({ email, name, password });
      }
      await models.userFeature.add(devUser.id, 'administrator', name);
    } catch {
      // ignore
    }
  }
}
