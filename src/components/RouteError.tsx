import React, { useEffect, useState } from 'react';
import { useRouteError } from 'react-router-dom';
import ErrorFallback from './ErrorFallback';
import { isStaleDeployError, reloadForNewDeploy } from '@/lib/staleDeploy';

/**
 * The router's error screen. Replaces React Router's default "Unexpected
 * Application Error!" page. If the error comes from a tab left open across a
 * deploy, it reloads the page once (which fetches the new build) instead of
 * showing anything; otherwise it shows the site's own error message.
 */
export default function RouteError() {
  const error = useRouteError();
  const stale = isStaleDeployError(error);
  const [reloading, setReloading] = useState(stale);

  useEffect(() => {
    if (stale && !reloadForNewDeploy()) setReloading(false);
  }, [stale]);

  if (reloading) {
    return <p className="p-8 text-center body-muted" role="status">Chargement de la nouvelle version du site…</p>;
  }
  return (
    <ErrorFallback
      error={error instanceof Error ? error : undefined}
      resetErrorBoundary={() => window.location.reload()}
    />
  );
}
