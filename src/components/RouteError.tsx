import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

/** Router errorElement: failed lazy chunk, thrown loader error, render crash. */
export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Unknown error";
  return (
    <main id="main" className="site-main">
      <h1>Something went wrong</h1>
      <p>Please reload the page. If it keeps happening, try again later.</p>
      {import.meta.env.DEV ? <pre>{message}</pre> : null}
      <p>
        <Link to="/">Go to home</Link>
      </p>
    </main>
  );
}
