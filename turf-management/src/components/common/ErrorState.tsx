export default function ErrorState({ message = "Something went wrong.", onRetry = () => window.location.reload() }) {
  return (
    <div role="alert" className="grid min-h-dvh place-content-center gap-3 p-6 text-center">
      <p className="font-semibold">{message}</p>
      <button type="button" onClick={onRetry} className="mx-auto min-h-11 rounded-lg bg-primary px-5 text-sm text-primary-foreground">Try again</button>
    </div>
  );
}