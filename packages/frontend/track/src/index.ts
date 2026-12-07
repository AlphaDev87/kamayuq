import { enableAutoTrack, makeTracker } from './auto';
import { type EventArgs, type Events } from './events';
import { flushTelemetry, setTelemetryContext } from './telemetry';
import { tracker } from './tracker';
export const track = makeTracker((event, props) => {
  tracker.track(event, props);
});

export {
  enableAutoTrack,
  type EventArgs,
  type Events,
  flushTelemetry,
  setTelemetryContext,
  tracker,
};
export default track;
