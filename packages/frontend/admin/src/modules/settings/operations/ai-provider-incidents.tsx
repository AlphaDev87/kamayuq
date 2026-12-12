import { Badge } from '@affine/admin/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@affine/admin/components/ui/card';
import { useQuery } from '@affine/admin/use-query';
import { aiProviderIncidentsQuery } from '@affine/graphql';

/**
 * Kamayuq (#33): rechazos del proveedor de IA. Los que se corrigieron solos ya no
 * afectan a nadie, pero hay que llevar la corrección al código; los demás
 * necesitan una corrección para que la IA vuelva a andar.
 */
export function AiProviderIncidents() {
  const { data } = useQuery({ query: aiProviderIncidentsQuery });
  const incidents = data.aiProviderIncidents;

  return (
    <Card className="border-border/60 shadow-none">
      <CardHeader className="space-y-1">
        <CardTitle className="text-sm">Provider incidents</CardTitle>
        <p className="text-xs leading-5 text-muted-foreground">
          Requests the AI provider rejected because of how they were built (for
          example, Gemini stopped accepting a schema field). When the cause is a
          schema field, Kamayuq removes it and retries, so people do not see an
          error. Each incident is also written to the server log and emailed to
          the administrators.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {incidents.length === 0 ? (
          <p
            className="text-sm text-muted-foreground"
            data-testid="ai-provider-incidents-empty"
          >
            No incidents.
          </p>
        ) : (
          incidents.map(incident => (
            <div
              key={incident.id}
              data-testid="ai-provider-incident"
              className="space-y-1 rounded-md border border-border/60 px-3 py-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={incident.autoFixed ? 'secondary' : 'destructive'}
                >
                  {incident.autoFixed ? 'Fixed automatically' : 'Needs a fix'}
                </Badge>
                <span className="text-sm">
                  {incident.autoFixed
                    ? `Removed field “${incident.field}”${incident.tool ? ` from ${incident.tool}` : ''}`
                    : 'Request rejected'}
                </span>
                <span className="text-xs text-muted-foreground">
                  {[incident.provider, incident.model]
                    .filter(Boolean)
                    .join(' · ')}{' '}
                  · {new Date(incident.occurredAt).toLocaleString()}
                </span>
              </div>
              <p className="break-words text-xs text-muted-foreground">
                {incident.detail}
              </p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
