export default async function PublicNotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-4xl font-semibold">Public note page: {slug}</h1>
    </main>
  );
}
