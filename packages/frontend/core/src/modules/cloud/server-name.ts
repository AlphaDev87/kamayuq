export const DEFAULT_SELF_HOSTED_SERVER_NAME = 'Kamayuq';

// Kamayuq: el nombre que se le puso al servidor, sin anteponer la marca
// (antes salía "Kamayuq (Kamayuq (staging))").
export function getSelfHostedServerName(serverName?: string | null) {
  return serverName?.trim() || DEFAULT_SELF_HOSTED_SERVER_NAME;
}
