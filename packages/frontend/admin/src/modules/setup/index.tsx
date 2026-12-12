import { KamayuqLogo } from '@affine/component/kamayuq-logo';
import { Navigate } from 'react-router-dom';

import { useServerConfig } from '../common';
import { Form } from './form';

export function Setup() {
  const config = useServerConfig();

  if (config.initialized) {
    return <Navigate to="/admin" />;
  }

  return (
    <div className="w-full lg:grid lg:grid-cols-2 h-dvh">
      <div className="flex items-center justify-center py-12 h-full">
        <Form />
      </div>
      <div className="hidden bg-muted lg:flex lg:items-center lg:justify-center">
        <KamayuqLogo className="h-1/2 w-1/2" />
      </div>
    </div>
  );
}

export { Setup as Component };
